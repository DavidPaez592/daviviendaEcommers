/**
 * GET /api/orders - Obtener órdenes del usuario (o todas si admin)
 * POST /api/orders - Crear orden desde carrito (checkout)
 */

import { NextRequest } from "next/server";
import { OrderService } from "@/core/services/order.service";
import { successResponse, errorResponse } from "@/lib/api-response";
import { validateRequest } from "@/lib/lucia";
import { AuthenticationError } from "@/core/errors/app-errors";

export async function GET(request: NextRequest) {
  try {
    const { user } = await validateRequest();

    if (!user) {
      throw new AuthenticationError();
    }

    // Admin puede ver todas las órdenes
    if (user.role === "ADMIN") {
      const searchParams = request.nextUrl.searchParams;
      const filters = {
        status: searchParams.get("status") || undefined,
        limit: searchParams.get("limit")
          ? Number(searchParams.get("limit"))
          : 20,
        offset: searchParams.get("offset")
          ? Number(searchParams.get("offset"))
          : 0,
      };

      const result = await OrderService.getAllOrders(filters);
      return successResponse(result);
    }

    // Usuario regular solo ve sus órdenes
    const orders = await OrderService.getUserOrders(user.id);
    return successResponse({ orders });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST() {
  try {
    const { user } = await validateRequest();

    if (!user) {
      throw new AuthenticationError();
    }

    const order = await OrderService.createOrderFromCart(user.id);

    return successResponse(order, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
