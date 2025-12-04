/**
 * GET /api/products - Listar productos con filtros
 * POST /api/products - Crear producto (solo admin)
 */

import { NextRequest } from "next/server";
import { ProductService } from "@/core/services/product.service";
import {
  createProductSchema,
  productQuerySchema,
} from "@/core/validations/product.validation";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequest } from "@/lib/lucia";
import { AuthenticationError, AuthorizationError } from "@/core/errors/app-errors";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    const queryData = {
      category: searchParams.get("category") || undefined,
      search: searchParams.get("search") || undefined,
      minPrice: searchParams.get("minPrice")
        ? Number(searchParams.get("minPrice"))
        : undefined,
      maxPrice: searchParams.get("maxPrice")
        ? Number(searchParams.get("maxPrice"))
        : undefined,
      isActive: searchParams.get("isActive")
        ? searchParams.get("isActive") === "true"
        : undefined,
      limit: searchParams.get("limit")
        ? Number(searchParams.get("limit"))
        : 20,
      offset: searchParams.get("offset")
        ? Number(searchParams.get("offset"))
        : 0,
    };

    const validatedQuery = productQuerySchema.parse(queryData);
    const result = await ProductService.getProducts(validatedQuery);

    return successResponse(result);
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

    if (user.role !== "ADMIN") {
      throw new AuthorizationError("Solo administradores pueden crear productos");
    }

    const body = await request.json();
    const validatedData = createProductSchema.parse(body);

    const product = await ProductService.createProduct(validatedData);

    return successResponse(product, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
