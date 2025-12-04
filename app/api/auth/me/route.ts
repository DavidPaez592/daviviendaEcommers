/**
 * GET /api/auth/me
 * Obtener usuario actual
 */

import { validateRequest } from "@/lib/lucia";
import { successResponse, errorResponse } from "@/lib/api-response";
import { AuthenticationError } from "@/core/errors/app-errors";

export async function GET() {
  try {
    const { user } = await validateRequest();

    if (!user) {
      throw new AuthenticationError();
    }

    return successResponse(user);
  } catch (error) {
    return errorResponse(error);
  }
}
