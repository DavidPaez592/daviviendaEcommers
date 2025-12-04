/**
 * POST /api/auth/register
 * Registrar nuevo usuario
 */

import { NextRequest } from "next/server";
import { AuthService } from "@/core/services/auth.service";
import { registerSchema } from "@/core/validations/auth.validation";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = registerSchema.parse(body);

    const result = await AuthService.register(
      validatedData.email,
      validatedData.password,
      validatedData.name
    );

    return successResponse(
      {
        user: result.user,
      },
      201
    );
  } catch (error) {
    return errorResponse(error);
  }
}
