/**
 * Validaciones Zod - Cart
 * Control de carrito con validación de stock en tiempo real
 */

import { z } from "zod";

export const addToCartSchema = z.object({
  productId: z.string().cuid("ID de producto inválido"),
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero")
    .positive("La cantidad debe ser mayor a 0")
    .max(100, "Máximo 100 unidades por producto"),
});

export const updateCartItemSchema = z.object({
  quantity: z
    .number()
    .int()
    .positive("La cantidad debe ser mayor a 0")
    .max(100, "Máximo 100 unidades"),
});

export const removeFromCartSchema = z.object({
  productId: z.string().cuid("ID de producto inválido"),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type RemoveFromCartInput = z.infer<typeof removeFromCartSchema>;
