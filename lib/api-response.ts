/**
 * API Response Utilities
 * Helpers para respuestas consistentes
 */

import { NextResponse } from "next/server";
import { ApiResponse } from "@/core/domain/types";
import { AppError } from "@/core/errors/app-errors";
import { ZodError } from "zod";

export function successResponse<T>(data: T, status: number = 200) {
  const response: ApiResponse<T> = {
    success: true,
    data,
  };
  return NextResponse.json(response, { status });
}

export function errorResponse(error: unknown) {
  console.error("API Error:", error);

  // Zod validation errors
  if (error instanceof ZodError) {
    const response: ApiResponse = {
      success: false,
      error: {
        message: error.issues[0]?.message || "Validation error",
        code: "VALIDATION_ERROR",
      },
    };
    return NextResponse.json(response, { status: 400 });
  }

  // Custom app errors
  if (error instanceof AppError) {
    const response: ApiResponse = {
      success: false,
      error: {
        message: error.message,
        code: error.code,
      },
    };
    return NextResponse.json(response, { status: error.statusCode });
  }

  // Generic errors
  const response: ApiResponse = {
    success: false,
    error: {
      message: "Error interno del servidor",
      code: "INTERNAL_ERROR",
    },
  };
  return NextResponse.json(response, { status: 500 });
}
