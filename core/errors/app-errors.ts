/**
 * Custom Error Classes
 * Manejo de errores enterprise con códigos específicos
 */

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, "VALIDATION_ERROR");
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = "No autenticado") {
    super(message, 401, "AUTHENTICATION_ERROR");
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = "No autorizado") {
    super(message, 403, "AUTHORIZATION_ERROR");
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = "Recurso") {
    super(`${resource} no encontrado`, 404, "NOT_FOUND");
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, "CONFLICT_ERROR");
  }
}

export class InsufficientStockError extends AppError {
  constructor(productName: string, available: number) {
    super(
      `Stock insuficiente para ${productName}. Disponible: ${available}`,
      409,
      "INSUFFICIENT_STOCK"
    );
  }
}

export class InvalidCredentialsError extends AppError {
  constructor() {
    super("Credenciales inválidas", 401, "INVALID_CREDENTIALS");
  }
}
