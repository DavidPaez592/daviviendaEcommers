/**
 * PATCH /api/cart/[productId] - Actualizar cantidad de item
 * DELETE /api/cart/[productId] - Eliminar item del carrito
 */

import { NextRequest } from "next/server";
import { CartService } from "@/core/services/cart.service";
import { updateCartItemSchema } from "@/core/validations/cart.validation";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequest } from "@/lib/lucia";
import { AuthenticationError } from "@/core/errors/app-errors";

type Params = {
  params: Promise<{
    productId: string;
  }>;
};

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { user } = await validateRequest();

    if (!user) {
      throw new AuthenticationError();
    }

    const { productId } = await params;
    const body = await request.json();
    const validatedData = updateCartItemSchema.parse(body);

    const cartItem = await CartService.updateCartItem(
      user.id,
      productId,
      validatedData.quantity
    );

    return successResponse(cartItem);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const { user } = await validateRequest();

    if (!user) {
      throw new AuthenticationError();
    }

    const { productId } = await params;
    await CartService.removeFromCart(user.id, productId);

    return successResponse({ message: "Item eliminado del carrito" });
  } catch (error) {
    return errorResponse(error);
  }
}
