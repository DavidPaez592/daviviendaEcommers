/**
 * API Client Utilities
 * Helpers para llamadas HTTP con manejo de errores
 */

import type { ApiResponse } from "@/core/domain/types";

class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data: ApiResponse<T> = await response.json();

  if (!response.ok || !data.success) {
    throw new ApiError(
      data.error?.message || "Error desconocido",
      response.status,
      data.error?.code
    );
  }

  return data.data as T;
}

export const api = {
  get: async <T>(url: string): Promise<T> => {
    const response = await fetch(url, {
      method: "GET",
      credentials: "include",
    });
    return handleResponse<T>(response);
  },

  post: async <T>(url: string, body?: unknown): Promise<T> => {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(response);
  },

  patch: async <T>(url: string, body?: unknown): Promise<T> => {
    const response = await fetch(url, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(response);
  },

  delete: async <T>(url: string): Promise<T> => {
    const response = await fetch(url, {
      method: "DELETE",
      credentials: "include",
    });
    return handleResponse<T>(response);
  },
};

export { ApiError };
