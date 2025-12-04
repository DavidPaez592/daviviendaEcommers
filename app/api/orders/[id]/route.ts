/**
 * GET /api/orders/[id] - Obtener orden por ID
 * PATCH /api/orders/[id] - Actualizar estado de orden (solo admin)
 */

import { NextRequest } from "next/server";
import { OrderService } from "@/core/services/order.service";
import { updateOrderStatusSchema } from "@/core/validations/order.validation";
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
    const { user } = await validateRequest();

    if (!user) {
      throw new AuthenticationError();
    }

    const { id } = await params;

    // Admin puede ver cualquier orden, usuarios solo las suyas
    const order = await OrderService.getOrderById(
      id,
      user.role === "ADMIN" ? undefined : user.id
    );

    return successResponse(order);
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

    const { id } = await params;
    const body = await request.json();
    const validatedData = updateOrderStatusSchema.parse(body);

    // Obtener la orden para verificar permisos
    const existingOrder = await OrderService.getOrderById(id, user.id);
    
    // Admin puede actualizar cualquier orden
    // El dueño de la orden puede actualizar de PENDING a CONFIRMED (auto-confirmación)
    if (user.role !== "ADMIN") {
      if (existingOrder.userId !== user.id) {
        throw new AuthorizationError("No tienes permisos para actualizar esta orden");
      }
      
      // Solo permitir cambiar de PENDING a CONFIRMED para usuarios normales
      if (existingOrder.status !== "PENDING" || validatedData.status !== "CONFIRMED") {
        throw new AuthorizationError(
          "Solo puedes confirmar tus propias órdenes pendientes"
        );
      }
    }

    const order = await OrderService.updateOrderStatus(
      id,
      validatedData.status
    );

    return successResponse(order);
  } catch (error) {
    return errorResponse(error);
  }
}
