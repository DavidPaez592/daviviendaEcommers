/**
 * POST /api/auth/login
 * Login de usuario
 */

import { NextRequest } from "next/server";
import { AuthService } from "@/core/services/auth.service";
import { loginSchema } from "@/core/validations/auth.validation";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = loginSchema.parse(body);

    const result = await AuthService.login(
      validatedData.email,
      validatedData.password
    );

    return successResponse({
      user: result.user,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
