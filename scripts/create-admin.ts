#!/usr/bin/env tsx

/**
 * Create Admin User Script
 * Uso: npx tsx scripts/create-admin.ts
 */

import { PrismaClient } from "@prisma/client";
import { hash } from "bcrypt";
import * as readline from "readline";

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
}

async function main() {
  console.log("\n🔐 Crear Usuario Administrador\n");

  const email = await question("Email del admin: ");
  const password = await question("Contraseña (mín. 8 caracteres): ");
  const name = await question("Nombre (opcional): ");

  // Validaciones básicas
  if (!email || !email.includes("@")) {
    console.error("❌ Email inválido");
    process.exit(1);
  }

  if (!password || password.length < 8) {
    console.error("❌ La contraseña debe tener al menos 8 caracteres");
    process.exit(1);
  }

  // Verificar si ya existe
  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    console.error(`❌ Ya existe un usuario con el email: ${email}`);
    process.exit(1);
  }

  // Hash de contraseña
  const passwordHash = await hash(password, 10);

  // Crear usuario
  const admin = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: name || null,
      role: "ADMIN",
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
  });

  console.log("\n✅ Usuario administrador creado exitosamente!");
  console.log("\nDetalles:");
  console.log(`  ID: ${admin.id}`);
  console.log(`  Email: ${admin.email}`);
  console.log(`  Nombre: ${admin.name || "(sin nombre)"}`);
  console.log(`  Role: ${admin.role}`);
  console.log(`  Creado: ${admin.createdAt.toISOString()}`);
  console.log("\n🎉 Ahora puedes iniciar sesión con estas credenciales.\n");
}

main()
  .catch((error) => {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    rl.close();
  });
