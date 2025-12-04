/**
 * Auth Service
 * Lógica de negocio para autenticación
 */

import { prisma } from "@/lib/prisma";
import { hash, compare } from "bcrypt";
import { createSession } from "@/lib/lucia";
import {
  InvalidCredentialsError,
  ConflictError,
} from "@/core/errors/app-errors";

const SALT_ROUNDS = 10;

export class AuthService {
  /**
   * Registrar nuevo usuario
   */
  static async register(email: string, password: string, name?: string) {
    // Verificar si el email ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictError("El email ya está registrado");
    }

    // Hash de contraseña
    const passwordHash = await hash(password, SALT_ROUNDS);

    // Crear usuario
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role: "CUSTOMER",
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    // Crear sesión
    const session = await createSession(user.id);

    return { user, session };
  }

  /**
   * Login de usuario
   */
  static async login(email: string, password: string) {
    // Buscar usuario
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new InvalidCredentialsError();
    }

    // Verificar contraseña
    const validPassword = await compare(password, user.passwordHash);

    if (!validPassword) {
      throw new InvalidCredentialsError();
    }

    // Crear sesión
    const session = await createSession(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      session,
    };
  }

  /**
   * Obtener usuario por ID
   */
  static async getUserById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });
  }
}
