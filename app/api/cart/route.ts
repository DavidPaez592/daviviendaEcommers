/**
 * GET /api/cart - Obtener carrito del usuario
 * POST /api/cart - Agregar producto al carrito
 * DELETE /api/cart - Limpiar carrito completo
 */

import { NextRequest } from "next/server";
import { CartService } from "@/core/services/cart.service";
import { addToCartSchema } from "@/core/validations/cart.validation";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequest } from "@/lib/lucia";
import { AuthenticationError } from "@/core/errors/app-errors";

export async function GET() {
  try {
    const { user } = await validateRequest();

    if (!user) {
      throw new AuthenticationError();
    }

    const cart = await CartService.getCart(user.id);

    return successResponse(cart);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { user } = await validateRequest();

    if (!user) {
      throw new AuthenticationError();
    }

    const body = await request.json();
    const validatedData = addToCartSchema.parse(body);

    const cartItem = await CartService.addToCart(
      user.id,
      validatedData.productId,
      validatedData.quantity
    );

    return successResponse(cartItem, 201);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE() {
  try {
    const { user } = await validateRequest();

    if (!user) {
      throw new AuthenticationError();
    }

    await CartService.clearCart(user.id);

    return successResponse({ message: "Carrito limpiado exitosamente" });
  } catch (error) {
    return errorResponse(error);
  }
}
