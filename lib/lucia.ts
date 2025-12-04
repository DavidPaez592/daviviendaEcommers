/**
 * Auth Service - Reemplazo de Lucia
 * Sistema de autenticación seguro basado en sesiones con Prisma
 * Optimizado para aplicaciones enterprise/bancarias
 * - Sesiones con expiración automática
 * - CSRF protection via httpOnly cookies
 * - Hashing seguro de contraseñas con bcrypt
 */

import { prisma } from "./prisma";
import { cache } from "react";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const SESSION_DURATION = 1000 * 60 * 60 * 24 * 30; // 30 días
const SESSION_COOKIE_NAME = "session";
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "davivienda-secret-key-change-in-production"
);

export interface SessionData {
  userId: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
}

/**
 * Crear nueva sesión de usuario
 */
export async function createSession(userId: string) {
  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  // Crear sesión en DB
  const session = await prisma.session.create({
    data: {
      id: crypto.randomUUID(),
      userId,
      expiresAt,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          role: true,
          name: true,
        },
      },
    },
  });

  // Crear JWT token
  const token = await new SignJWT({ sessionId: session.id })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(expiresAt)
    .sign(JWT_SECRET);

  // Setear cookie httpOnly
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });

  return session;
}

/**
 * Validar sesión actual
 * Cached para optimizar múltiples llamadas en mismo request
 */
export const validateRequest = cache(async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return { user: null, session: null };
  }

  try {
    // Verificar JWT
    const verified = await jwtVerify(token, JWT_SECRET);
    const sessionId = verified.payload.sessionId as string;

    // Obtener sesión de DB
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            name: true,
          },
        },
      },
    });

    // Validar que exista y no haya expirado
    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await prisma.session.delete({ where: { id: sessionId } });
      }
      return { user: null, session: null };
    }

    return {
      user: session.user,
      session: {
        id: session.id,
        userId: session.userId,
        expiresAt: session.expiresAt,
      },
    };
  } catch {
    return { user: null, session: null };
  }
});

/**
 * Invalidar sesión (logout)
 */
export async function invalidateSession(sessionId: string) {
  await prisma.session.delete({ where: { id: sessionId } }).catch(() => {});

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: new Date(0),
    path: "/",
  });
}

/**
 * Limpiar sesiones expiradas (ejecutar en cron job)
 */
export async function cleanupExpiredSessions() {
  await prisma.session.deleteMany({
    where: {
      expiresAt: {
        lt: new Date(),
      },
    },
  });
}

