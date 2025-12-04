# 🚀 Setup Guide - Davivienda E-commerce

Guía completa de configuración del proyecto desde cero.

---

## 📋 Prerrequisitos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js 18+** ([descargar](https://nodejs.org/))
- **npm** (viene con Node.js)
- **PostgreSQL 14+** ([descargar](https://www.postgresql.org/download/))
- **Git** (opcional)

---

## 🗄️ Configuración de Base de Datos

### Opción 1: PostgreSQL Local

1. **Instalar PostgreSQL** (si no lo tienes)
   - macOS: `brew install postgresql@14`
   - Windows: Descargar instalador desde postgresql.org
   - Linux: `sudo apt install postgresql-14`

2. **Iniciar el servicio**
   ```bash
   # macOS
   brew services start postgresql@14
   
   # Linux
   sudo systemctl start postgresql
   
   # Windows: se inicia automáticamente
   ```

3. **Crear base de datos**
   ```bash
   # Conectarse a PostgreSQL
   psql postgres
   
   # Dentro de psql:
   CREATE DATABASE davivienda_ecommerce;
   CREATE USER davivienda_user WITH PASSWORD 'password_seguro';
   GRANT ALL PRIVILEGES ON DATABASE davivienda_ecommerce TO davivienda_user;
   \q
   ```

### Opción 2: PostgreSQL en la Nube (Recomendado para pruebas)

Usa [Railway](https://railway.app/) o [Supabase](https://supabase.com/) para una base de datos PostgreSQL gratuita:

**Railway:**
1. Crear cuenta en railway.app
2. New Project → Provision PostgreSQL
3. Copiar el `DATABASE_URL` generado

**Supabase:**
1. Crear cuenta en supabase.com
2. New Project → esperar provisioning
3. Settings → Database → Connection String (URI)

---

## ⚙️ Configuración del Proyecto

### 1. Navegar al directorio del proyecto
```bash
cd davivienda-ecommerce
```

### 2. Instalar dependencias
```bash
npm install
```

Esto instalará:
- Next.js 15
- Prisma ORM
- React Query
- shadcn/ui
- Zod
- bcrypt
- Y todas las demás dependencias

### 3. Configurar variables de entorno

Editar el archivo `.env` en la raíz del proyecto:

```env
# Database (reemplazar con tu connection string)
DATABASE_URL="postgresql://davivienda_user:password_seguro@localhost:5432/davivienda_ecommerce?schema=public"

# Application
NODE_ENV="development"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# JWT Secret (generar uno seguro en producción)
JWT_SECRET="davivienda-jwt-secret-change-this-in-production"
```

**Generar JWT_SECRET seguro:**
```bash
openssl rand -base64 32
```

### 4. Generar cliente Prisma
```bash
npx prisma generate
```

Este comando:
- Genera el cliente TypeScript de Prisma
- Crea los tipos basados en el schema

### 5. Ejecutar migraciones
```bash
npx prisma migrate dev --name init
```

Este comando:
- Crea las tablas en PostgreSQL
- Genera un archivo de migración
- Sincroniza el schema con la base de datos

### 6. (Opcional) Poblar base de datos con datos de prueba
```bash
npx prisma db seed
```

Esto crea:
- 2 usuarios (admin y cliente)
- 8 productos de ejemplo
- 1 carrito con items
- 1 orden de prueba

**Credenciales de prueba:**
- Admin: `admin@davivienda.com` / `Admin123!`
- Cliente: `cliente@ejemplo.com` / `Customer123!`

---

## 🎬 Iniciar Aplicación

### Modo Desarrollo
```bash
npm run dev
```

Abre tu navegador en: **http://localhost:3000**

### Modo Producción
```bash
npm run build
npm run start
```

---

## 🔍 Verificar Instalación

### 1. Abrir Prisma Studio (GUI para base de datos)
```bash
npx prisma studio
```

Se abrirá en **http://localhost:5555**

Deberías ver:
- Tablas: User, Product, Order, OrderItem, CartItem, Session
- Datos (si ejecutaste el seed)

### 2. Probar endpoints de API

**Verificar que el servidor está corriendo:**
```bash
curl http://localhost:3000/api/auth/me
```

Debería retornar:
```json
{
  "success": false,
  "error": {
    "message": "No autenticado",
    "code": "AUTHENTICATION_ERROR"
  }
}
```

---

## 🧪 Probar la Aplicación

### Flujo de Testing Manual

1. **Ir a la página principal**
   - http://localhost:3000
   - Deberías ver el hero con "E-commerce Seguro y Moderno"

2. **Registrar un usuario**
   - Click en "Registrarse"
   - Email: `test@ejemplo.com`
   - Password: `Test123!` (mínimo 8 caracteres, con mayúscula y número)
   - Click "Registrarse"

3. **Ver productos**
   - Click en "Ver Productos" o navegar a `/products`
   - Deberías ver la lista de productos (si ejecutaste seed)

4. **Agregar al carrito**
   - Click en un producto
   - Click "Agregar al carrito"
   - Icono de carrito debería mostrar badge con cantidad

5. **Ver carrito**
   - Click en icono de carrito
   - Deberías ver tus items
   - Puedes actualizar cantidades o eliminar items

6. **Checkout**
   - En carrito, click "Proceder al pago"
   - Se crea una orden
   - Stock se actualiza automáticamente

7. **Ver órdenes**
   - Click en "Mis Órdenes"
   - Deberías ver tu orden recién creada

8. **Admin (si usaste seed)**
   - Logout
   - Login con `admin@davivienda.com` / `Admin123!`
   - Debería aparecer link "Admin" en navbar
   - Acceso a gestión de productos y órdenes

---

## 🐛 Troubleshooting

### Error: "Cannot find module '@prisma/client'"
```bash
npx prisma generate
```

### Error: "DATABASE_URL is not set"
- Verificar que `.env` existe en la raíz
- Verificar que DATABASE_URL tiene el formato correcto

### Error: "Port 3000 is already in use"
```bash
# Cambiar puerto temporalmente
PORT=3001 npm run dev
```

### Error: "relation does not exist"
```bash
# Resetear base de datos (⚠️ borra todos los datos)
npx prisma migrate reset
npx prisma db seed
```

### Problemas de conexión a PostgreSQL
```bash
# Verificar que PostgreSQL está corriendo
# macOS
brew services list | grep postgresql

# Linux
sudo systemctl status postgresql

# Probar conexión directa
psql $DATABASE_URL
```

---

## 📚 Recursos Adicionales

- [Documentación de Next.js](https://nextjs.org/docs)
- [Documentación de Prisma](https://www.prisma.io/docs)
- [Documentación de React Query](https://tanstack.com/query/latest)
- [Documentación de shadcn/ui](https://ui.shadcn.com/)

---

## 🔐 Notas de Seguridad

⚠️ **IMPORTANTE para PRODUCCIÓN:**

1. Cambiar `JWT_SECRET` a un valor aleatorio seguro
2. Usar contraseñas fuertes para PostgreSQL
3. Habilitar SSL en la conexión a base de datos
4. Configurar CORS apropiadamente
5. Implementar rate limiting en API endpoints
6. Usar variables de entorno para secretos (no commitear `.env`)

---

## ✅ Checklist de Setup

- [ ] Node.js instalado
- [ ] PostgreSQL instalado y corriendo
- [ ] Base de datos creada
- [ ] Dependencias instaladas (`npm install`)
- [ ] Variables de entorno configuradas (`.env`)
- [ ] Prisma cliente generado (`npx prisma generate`)
- [ ] Migraciones ejecutadas (`npx prisma migrate dev`)
- [ ] (Opcional) Seed ejecutado (`npx prisma db seed`)
- [ ] Aplicación corriendo (`npm run dev`)
- [ ] Tests manuales pasados

---

**¡Listo! 🎉 Tu aplicación está configurada y lista para usar.**

Si tienes problemas, revisa la sección de Troubleshooting o consulta los logs en la terminal.
