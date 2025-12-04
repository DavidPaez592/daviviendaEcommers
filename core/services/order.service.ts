/**
 * Order Service
 * Lógica de negocio para órdenes con transacciones atómicas
 */

import { prisma } from "@/lib/prisma";
import {
  NotFoundError,
  InsufficientStockError,
  ValidationError,
} from "@/core/errors/app-errors";
import { CartService } from "./cart.service";

export class OrderService {
  /**
   * Crear orden desde carrito (checkout)
   * Usa transacciones para atomicidad
   */
  static async createOrderFromCart(userId: string) {
    // Obtener carrito
    const cart = await CartService.getCart(userId);

    if (cart.items.length === 0) {
      throw new ValidationError("El carrito está vacío");
    }

    // Crear orden en transacción
    const order = await prisma.$transaction(async (tx: typeof prisma) => {
      // Verificar stock de todos los productos
      for (const item of cart.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product || product.stock < item.quantity) {
          throw new InsufficientStockError(
            item.product.name,
            product?.stock || 0
          );
        }
      }

      // Crear orden
      const newOrder = await tx.order.create({
        data: {
          userId,
          total: cart.total,
          status: "PENDING",
          orderItems: {
            create: cart.items.map((item: typeof cart.items[0]) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price,
            })),
          },
        },
        include: {
          orderItems: {
            include: {
              product: true,
            },
          },
        },
      });

      // Actualizar stock de productos
      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
          },
        });
      }

      // Limpiar carrito
      await tx.cartItem.deleteMany({
        where: { userId },
      });

      return newOrder;
    });

    return order;
  }

  /**
   * Obtener órdenes del usuario
   */
  static async getUserOrders(userId: string) {
    return prisma.order.findMany({
      where: { userId },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Obtener orden por ID
   */
  static async getOrderById(orderId: string, userId?: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundError("Orden");
    }

    // Si se especifica userId, verificar que la orden pertenece al usuario
    if (userId && order.userId !== userId) {
      throw new NotFoundError("Orden");
    }

    return order;
  }

  /**
   * Actualizar estado de orden (solo admin)
   */
  static async updateOrderStatus(
    orderId: string,
    status: "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED"
  ) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundError("Orden");
    }

    return prisma.order.update({
      where: { id: orderId },
      data: { status },
    });
  }

  /**
   * Obtener todas las órdenes (solo admin)
   */
  static async getAllOrders(filters?: {
    status?: string;
    limit?: number;
    offset?: number;
  }) {
    const { status, limit = 20, offset = 0 } = filters || {};

    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
            },
          },
          orderItems: {
            include: {
              product: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
      }),
      prisma.order.count({ where }),
    ]);

    return {
      data: orders,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }
}
