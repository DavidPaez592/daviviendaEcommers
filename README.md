# 🏦 Davivienda E-commerce

E-commerce enterprise full-stack con arquitectura modular, autenticación segura y checkout completo.

**Prueba Técnica - Desarrollador Full Stack**

---

## 📋 Tabla de Contenidos

- [Características](#características)
- [Stack Tecnológico](#stack-tecnológico)
- [Arquitectura](#arquitectura)
- [Instalación](#instalación)
- [Comandos](#comandos)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API Endpoints](#api-endpoints)
- [Decisiones Técnicas](#decisiones-técnicas)

---

## ✨ Características

### Funcionalidades Core

- ✅ **Autenticación completa**: Registro, login, logout con sesiones seguras
- ✅ **CRUD de productos**: Solo administradores pueden gestionar el catálogo
- ✅ **Control de stock**: Validación en tiempo real con transacciones atómicas
- ✅ **Carrito persistente**: Agregar, actualizar, eliminar productos
- ✅ **Checkout funcional**: Creación de órdenes con actualización automática de stock
- ✅ **Gestión de órdenes**: Usuarios ven sus órdenes, admins gestionan todas
- ✅ **Validaciones estrictas**: Zod en frontend y backend
- ✅ **UX/UI profesional**: Diseño minimalista estilo bancario con shadcn/ui

### Características de Seguridad

- 🔐 Autenticación basada en sesiones con JWT
- 🛡️ Cookies httpOnly y secure
- 🔒 Validaciones en cada capa (client, API, service, database)
- 🚫 Protección contra ataques de concurrencia en stock
- ✔️ Role-based access control (RBAC)

---

## 🚀 Stack Tecnológico

### Frontend
- **Next.js 15**: App Router, Server Components, optimizaciones automáticas
- **TypeScript**: Tipado estricto end-to-end
- **React Query**: Cache inteligente y gestión de estado del servidor
- **shadcn/ui**: Componentes accesibles y customizables
- **Tailwind CSS**: Estilos utility-first responsive

### Backend
- **Next.js API Routes**: Serverless functions optimizadas
- **Prisma ORM**: Type-safe database client con migraciones
- **PostgreSQL**: Base de datos relacional robusta
- **Zod**: Validación de schemas runtime
- **bcrypt**: Hashing seguro de contraseñas
- **jose**: JWT estándar para sesiones

---

## 🏗️ Arquitectura

### Patrón Modular

El proyecto sigue una arquitectura **modular y escalable** inspirada en DDD:

```
davivienda-ecommerce/
├── app/                      # Next.js App Router
│   ├── api/                  # API Routes
│   │   ├── auth/            # Endpoints de autenticación
│   │   ├── products/        # Endpoints de productos
│   │   ├── cart/            # Endpoints de carrito
│   │   └── orders/          # Endpoints de órdenes
│
├── modules/                  # Módulos de dominio (Feature-based)
│   ├── auth/hooks/          # React hooks para auth
│   ├── products/hooks/      # React hooks para productos
│   ├── cart/hooks/          # React hooks para carrito
│   └── orders/hooks/        # React hooks para órdenes
│
├── core/                     # Lógica de negocio compartida
│   ├── domain/              # Types e interfaces
│   ├── services/            # Business logic layer
│   ├── validations/         # Schemas Zod
│   └── errors/              # Custom error classes
│
├── lib/                      # Utilidades y configuración
│   ├── prisma.ts            # Prisma client singleton
│   ├── lucia.ts             # Auth service (sesiones)
│   ├── api-client.ts        # HTTP client wrapper
│   └── api-response.ts      # Response utilities
│
└── prisma/
    └── schema.prisma         # Database schema
```

### Capas de Abstracción

1. **Presentation Layer**: UI y rutas
2. **Application Layer**: React hooks y state management
3. **Domain Layer**: Lógica de negocio pura
4. **Data Layer**: Acceso a datos

---

## 📦 Instalación

### Prerrequisitos

- Node.js 18+ y npm
- PostgreSQL 14+ (local o remoto)

### Pasos

1. **Instalar dependencias**
```bash
npm install
```

2. **Configurar variables de entorno**

Editar `.env` con tus credenciales de PostgreSQL:
```env
DATABASE_URL="postgresql://usuario:password@localhost:5432/davivienda_ecommerce?schema=public"
JWT_SECRET="cambiar-en-produccion"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

3. **Generar cliente Prisma y migrar base de datos**
```bash
npx prisma generate
npx prisma migrate dev --name init
```

4. **Iniciar servidor de desarrollo**
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

---

## 🔧 Comandos

```bash
# Desarrollo
npm run dev            # Iniciar servidor de desarrollo
npm run build          # Compilar para producción
npm run start          # Iniciar servidor de producción
npm run lint           # Ejecutar linter

# Prisma
npx prisma studio      # Abrir Prisma Studio (GUI para DB)
npx prisma migrate dev # Crear migración
npx prisma generate    # Generar cliente Prisma
```

---

## 🔌 API Endpoints

### Autenticación
```
POST   /api/auth/register    # Registrar usuario
POST   /api/auth/login        # Iniciar sesión
POST   /api/auth/logout       # Cerrar sesión
GET    /api/auth/me           # Obtener usuario actual
```

### Productos
```
GET    /api/products          # Listar productos (con filtros)
POST   /api/products          # Crear producto (admin)
GET    /api/products/[id]     # Obtener producto por ID
PATCH  /api/products/[id]     # Actualizar producto (admin)
DELETE /api/products/[id]     # Eliminar producto (admin)
```

### Carrito
```
GET    /api/cart              # Obtener carrito del usuario
POST   /api/cart              # Agregar producto al carrito
PATCH  /api/cart/[productId]  # Actualizar cantidad
DELETE /api/cart/[productId]  # Eliminar item del carrito
```

### Órdenes
```
GET    /api/orders            # Listar órdenes
POST   /api/orders            # Crear orden desde carrito (checkout)
GET    /api/orders/[id]       # Obtener orden por ID
PATCH  /api/orders/[id]       # Actualizar estado (admin)
```

---

## 💡 Decisiones Técnicas

### 1. **¿Por qué Next.js 15?**
- App Router con Server Components
- API Routes serverless integradas
- Performance optimizada automáticamente
- ✅ **Apropiado para banca**: Aplicación monolítica moderna, fácil de auditar

### 2. **¿Por qué Prisma ORM?**
- Type-safety end-to-end
- Migraciones versionadas
- Transacciones atómicas (crítico para stock)
- ✅ **Apropiado para banca**: Queries auditables, prevención de SQL injection

### 3. **¿Por qué React Query?**
- Cache inteligente reduce carga en servidores
- Optimistic updates para UX fluida
- ✅ **Apropiado para banca**: Menor carga en servidores, mejor experiencia

### 4. **¿Por qué Zod?**
- Runtime validation en ambos lados
- Type inference automática
- ✅ **Apropiado para banca**: Validación estricta de datos sensibles

### 5. **Arquitectura Modular**
- Feature-based modules independientes
- Separation of Concerns
- SOLID principles
- ✅ **Apropiado para banca**: Escalable para equipos grandes

---

## 🏦 ¿Por qué este stack es apropiado para Davivienda?

1. **Seguridad First**: Validaciones en cada capa, sesiones seguras, RBAC
2. **Performance**: React Query + Server Components = menor carga
3. **Mantenibilidad**: Arquitectura modular SOLID
4. **Auditabilidad**: TypeScript + Prisma = queries trackeables
5. **Developer Experience**: Tooling moderno = alta productividad
6. **Costo-efectivo**: Stack open-source, serverless-ready

---

**Desarrollado por David Paez para Davivienda**
# daviviendaEcommers
