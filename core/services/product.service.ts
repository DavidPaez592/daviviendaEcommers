/**
 * Product Service
 * Lógica de negocio para productos
 */

import { prisma } from "@/lib/prisma";
import { NotFoundError } from "@/core/errors/app-errors";
import type {
  CreateProductInput,
  UpdateProductInput,
  ProductQueryInput,
} from "@/core/validations/product.validation";

export class ProductService {
  /**
   * Crear producto (solo admin)
   */
  static async createProduct(data: CreateProductInput) {
    return prisma.product.create({
      data,
    });
  }

  /**
   * Obtener productos con filtros y paginación
   */
  static async getProducts(query: ProductQueryInput) {
    const { category, search, minPrice, maxPrice, isActive, limit, offset } =
      query;

    const where: Record<string, unknown> = {
      deletedAt: null, // Solo productos no eliminados
    };

    if (category) where.category = category;
    if (isActive !== undefined) where.isActive = isActive;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {} as { gte?: number; lte?: number };
      if (minPrice !== undefined) (where.price as { gte?: number }).gte = minPrice;
      if (maxPrice !== undefined) (where.price as { lte?: number }).lte = maxPrice;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      data: products,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Obtener producto por ID
   */
  static async getProductById(id: string) {
    const product = await prisma.product.findFirst({
      where: { 
        id,
        deletedAt: null, // Solo productos no eliminados
      },
    });

    if (!product) {
      throw new NotFoundError("Producto");
    }

    return product;
  }

  /**
   * Actualizar producto (solo admin)
   */
  static async updateProduct(id: string, data: UpdateProductInput) {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundError("Producto");
    }

    return prisma.product.update({
      where: { id },
      data,
    });
  }

  /**
   * Eliminar producto (solo admin) - Soft delete
   */
  static async deleteProduct(id: string) {
    const product = await prisma.product.findFirst({
      where: { 
        id,
        deletedAt: null,
      },
    });

    if (!product) {
      throw new NotFoundError("Producto");
    }

    // Soft delete: marcar como eliminado en vez de borrar
    return prisma.product.update({
      where: { id },
      data: { 
        deletedAt: new Date(),
        isActive: false, // También marcamos como inactivo
      },
    });
  }

  /**
   * Verificar disponibilidad de stock
   */
  static async checkStock(productId: string, quantity: number) {
    const product = await this.getProductById(productId);

    return {
      available: product.stock >= quantity,
      currentStock: product.stock,
      requested: quantity,
    };
  }
}
