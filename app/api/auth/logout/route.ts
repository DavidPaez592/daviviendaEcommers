/**
 * POST /api/auth/logout
 * Cerrar sesión
 */

import { NextRequest } from "next/server";
import { validateRequest, invalidateSession } from "@/lib/lucia";
import { successResponse, errorResponse } from "@/lib/api-response";
import { AuthenticationError } from "@/core/errors/app-errors";

export async function POST(request: NextRequest) {
  try {
    const { session } = await validateRequest();

    if (!session) {
      throw new AuthenticationError();
    }

    await invalidateSession(session.id);

    return successResponse({ message: "Sesión cerrada exitosamente" });
  } catch (error) {
    return errorResponse(error);
  }
}
