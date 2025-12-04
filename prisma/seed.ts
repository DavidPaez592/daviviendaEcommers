/**
 * Prisma Seed Script
 * Datos de prueba para desarrollo y testing
 * Ejecutar: npx prisma db seed
 */

import { PrismaClient } from "@prisma/client";
import { hash } from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Limpiar datos existentes
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  // Crear usuarios
  const adminPassword = await hash("Admin123!", 10);
  const customerPassword = await hash("Customer123!", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@davivienda.com",
      passwordHash: adminPassword,
      name: "Administrador",
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: "cliente@ejemplo.com",
      passwordHash: customerPassword,
      name: "Cliente de Prueba",
      role: "CUSTOMER",
    },
  });

  console.log("✅ Usuarios creados:", { admin: admin.email, customer: customer.email });

  // Crear productos
  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: "MacBook Pro 14\"",
        description: "Potente laptop con chip M3 Pro, 16GB RAM, 512GB SSD",
        price: 2499.99,
        stock: 15,
        category: "Laptops",
        imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8",
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        name: "iPhone 15 Pro",
        description: "Smartphone premium con cámara de 48MP y chip A17 Pro",
        price: 1199.99,
        stock: 30,
        category: "Smartphones",
        imageUrl: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5",
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        name: "AirPods Pro",
        description: "Audífonos inalámbricos con cancelación de ruido activa",
        price: 249.99,
        stock: 50,
        category: "Accesorios",
        imageUrl: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7",
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        name: "iPad Air",
        description: "Tablet versátil con chip M1 y pantalla Liquid Retina",
        price: 599.99,
        stock: 20,
        category: "Tablets",
        imageUrl: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0",
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        name: "Apple Watch Series 9",
        description: "Smartwatch con monitoreo avanzado de salud",
        price: 399.99,
        stock: 25,
        category: "Wearables",
        imageUrl: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a",
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        name: "Samsung Galaxy S24 Ultra",
        description: "Flagship Android con S Pen y zoom 100x",
        price: 1299.99,
        stock: 18,
        category: "Smartphones",
        imageUrl: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c",
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        name: "Dell XPS 15",
        description: "Laptop potente para creadores de contenido",
        price: 1899.99,
        stock: 12,
        category: "Laptops",
        imageUrl: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed",
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        name: "Sony WH-1000XM5",
        description: "Audífonos over-ear con mejor cancelación de ruido",
        price: 399.99,
        stock: 35,
        category: "Accesorios",
        imageUrl: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb",
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ ${products.length} productos creados`);

  // Crear carrito de prueba para el cliente
  await prisma.cartItem.create({
    data: {
      userId: customer.id,
      productId: products[0].id,
      quantity: 1,
    },
  });

  await prisma.cartItem.create({
    data: {
      userId: customer.id,
      productId: products[2].id,
      quantity: 2,
    },
  });

  console.log("✅ Carrito de prueba creado");

  // Crear orden de ejemplo
  const order = await prisma.order.create({
    data: {
      userId: customer.id,
      total: 1749.98,
      status: "CONFIRMED",
      orderItems: {
        create: [
          {
            productId: products[1].id,
            quantity: 1,
            price: 1199.99,
          },
          {
            productId: products[2].id,
            quantity: 2,
            price: 249.99,
          },
        ],
      },
    },
  });

  console.log("✅ Orden de ejemplo creada:", order.id);

  console.log("\n🎉 Seeding completado!");
  console.log("\n📝 Credenciales de prueba:");
  console.log("   Admin: admin@davivienda.com / Admin123!");
  console.log("   Cliente: cliente@ejemplo.com / Customer123!");
}

main()
  .catch((e) => {
    console.error("❌ Error en seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
