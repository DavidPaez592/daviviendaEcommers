/**
 * Cart Service
 * Lógica de negocio para carrito de compras
 */

import { prisma } from "@/lib/prisma";
import {
  NotFoundError,
  InsufficientStockError,
} from "@/core/errors/app-errors";
import { ProductService } from "./product.service";

export class CartService {
  /**
   * Obtener carrito del usuario
   */
  static async getCart(userId: string) {
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: {
        product: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Calcular total
    type CartItemType = typeof cartItems[0];
    const total = cartItems.reduce(
      (sum: number, item: CartItemType) => sum + Number(item.product.price) * item.quantity,
      0
    );

    return {
      items: cartItems,
      total,
      itemCount: cartItems.reduce((sum: number, item: CartItemType) => sum + item.quantity, 0),
    };
  }

  /**
   * Agregar producto al carrito
   */
  static async addToCart(
    userId: string,
    productId: string,
    quantity: number
  ) {
    // Verificar que el producto existe y está activo
    const product = await ProductService.getProductById(productId);

    if (!product.isActive) {
      throw new NotFoundError("Producto");
    }

    // Verificar stock
    const existingCartItem = await prisma.cartItem.findUnique({
      where: {
        userId_productId: { userId, productId },
      },
    });

    const totalQuantity = (existingCartItem?.quantity || 0) + quantity;

    if (product.stock < totalQuantity) {
      throw new InsufficientStockError(product.name, product.stock);
    }

    // Agregar o actualizar item
    const cartItem = await prisma.cartItem.upsert({
      where: {
        userId_productId: { userId, productId },
      },
      create: {
        userId,
        productId,
        quantity,
      },
      update: {
        quantity: { increment: quantity },
      },
      include: {
        product: true,
      },
    });

    return cartItem;
  }

  /**
   * Actualizar cantidad de item en carrito
   */
  static async updateCartItem(
    userId: string,
    productId: string,
    quantity: number
  ) {
    const cartItem = await prisma.cartItem.findUnique({
      where: {
        userId_productId: { userId, productId },
      },
      include: { product: true },
    });

    if (!cartItem) {
      throw new NotFoundError("Item del carrito");
    }

    // Verificar stock
    if (cartItem.product.stock < quantity) {
      throw new InsufficientStockError(
        cartItem.product.name,
        cartItem.product.stock
      );
    }

    return prisma.cartItem.update({
      where: {
        userId_productId: { userId, productId },
      },
      data: { quantity },
      include: { product: true },
    });
  }

  /**
   * Eliminar item del carrito
   */
  static async removeFromCart(userId: string, productId: string) {
    const cartItem = await prisma.cartItem.findUnique({
      where: {
        userId_productId: { userId, productId },
      },
    });

    if (!cartItem) {
      throw new NotFoundError("Item del carrito");
    }

    return prisma.cartItem.delete({
      where: {
        userId_productId: { userId, productId },
      },
    });
  }

  /**
   * Limpiar carrito completo
   */
  static async clearCart(userId: string) {
    return prisma.cartItem.deleteMany({
      where: { userId },
    });
  }
}
