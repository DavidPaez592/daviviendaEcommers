/**
 * GET /api/products/[id] - Obtener producto por ID
 * PATCH /api/products/[id] - Actualizar producto (solo admin)
 * DELETE /api/products/[id] - Eliminar producto (solo admin)
 */

import { NextRequest } from "next/server";
import { ProductService } from "@/core/services/product.service";
import { updateProductSchema } from "@/core/validations/product.validation";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequest } from "@/lib/lucia";
import {
  AuthenticationError,
  AuthorizationError,
} from "@/core/errors/app-errors";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const product = await ProductService.getProductById(id);
    return successResponse(product);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { user } = await validateRequest();

    if (!user) {
      throw new AuthenticationError();
    }

    if (user.role !== "ADMIN") {
      throw new AuthorizationError(
        "Solo administradores pueden actualizar productos"
      );
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = updateProductSchema.parse(body);

    const product = await ProductService.updateProduct(id, validatedData);

    return successResponse(product);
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

    if (user.role !== "ADMIN") {
      throw new AuthorizationError(
        "Solo administradores pueden eliminar productos"
      );
    }

    const { id } = await params;
    await ProductService.deleteProduct(id);

    return successResponse({ message: "Producto eliminado exitosamente" });
  } catch (error) {
    return errorResponse(error);
  }
}
