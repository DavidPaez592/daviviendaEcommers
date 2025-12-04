# ⚡ Quick Start - Davivienda E-commerce

Guía rápida para comenzar en **5 minutos**.

---

## 🎯 Pre-requisitos Mínimos

- Node.js 18+ instalado
- PostgreSQL corriendo (o usar Railway/Supabase)

---

## 🚀 Setup en 4 Pasos

### 1️⃣ Instalar dependencias
```bash
npm install
```

### 2️⃣ Configurar base de datos

Editar `.env`:
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/davivienda_ecommerce"
```

### 3️⃣ Inicializar base de datos
```bash
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```

### 4️⃣ Iniciar aplicación
```bash
npm run dev
```

🎉 Abre http://localhost:3000

---

## 🔑 Credenciales de Prueba

Después del seed:

**Admin:**
- Email: `admin@davivienda.com`
- Password: `Admin123!`

**Cliente:**
- Email: `cliente@ejemplo.com`
- Password: `Customer123!`

---

## 🧪 Probar Funcionalidades

### 1. Como Cliente
```
1. Ir a /register
2. Crear cuenta (email + password con mayúscula/número)
3. Ir a /products
4. Agregar productos al carrito
5. Ir a /cart
6. Click en "Checkout"
7. Ver orden en /orders
```

### 2. Como Admin
```
1. Login con admin@davivienda.com
2. Ir a /admin (si implementado) o usar API:
   - POST /api/products (crear producto)
   - PATCH /api/products/[id] (editar)
   - DELETE /api/products/[id] (eliminar)
   - PATCH /api/orders/[id] (cambiar estado)
```

---

## 🔧 Comandos Útiles

```bash
# Ver base de datos (GUI)
npx prisma studio

# Crear admin desde terminal
npx tsx scripts/create-admin.ts

# Resetear base de datos
npx prisma migrate reset

# Ver logs en tiempo real
npm run dev | grep -v "webpack"

# Linter
npm run lint
```

---

## 📚 Endpoints API Principales

### Auth
```bash
# Registrar
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123!"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123!"}'

# Obtener usuario actual
curl http://localhost:3000/api/auth/me \
  -H "Cookie: session=..."
```

### Productos
```bash
# Listar productos
curl http://localhost:3000/api/products

# Obtener producto específico
curl http://localhost:3000/api/products/[id]

# Crear producto (admin)
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Cookie: session=..." \
  -d '{"name":"iPhone","price":999,"stock":10}'
```

### Carrito
```bash
# Ver carrito
curl http://localhost:3000/api/cart \
  -H "Cookie: session=..."

# Agregar al carrito
curl -X POST http://localhost:3000/api/cart \
  -H "Content-Type: application/json" \
  -H "Cookie: session=..." \
  -d '{"productId":"xxx","quantity":1}'
```

### Órdenes
```bash
# Ver órdenes
curl http://localhost:3000/api/orders \
  -H "Cookie: session=..."

# Checkout
curl -X POST http://localhost:3000/api/orders \
  -H "Cookie: session=..."
```

---

## 🐛 Troubleshooting Rápido

### Error: Cannot find module '@prisma/client'
```bash
npx prisma generate
```

### Error: Port 3000 in use
```bash
lsof -ti:3000 | xargs kill
# o
PORT=3001 npm run dev
```

### Error: Database connection
```bash
# Verificar PostgreSQL
pg_isready
# o
psql $DATABASE_URL
```

### Base de datos corrupta
```bash
npx prisma migrate reset --force
npx prisma db seed
```

---

## 📖 Más Información

- **Setup completo**: Ver `SETUP.md`
- **Arquitectura**: Ver `ARCHITECTURE.md`
- **API docs**: Ver `README.md`
- **Resumen**: Ver `SUMMARY.md`

---

## ✅ Checklist de Verificación

- [ ] `npm run dev` funciona
- [ ] http://localhost:3000 carga
- [ ] Puedo registrar un usuario
- [ ] Puedo agregar productos al carrito
- [ ] Puedo hacer checkout
- [ ] `npx prisma studio` muestra datos

---

**¡Listo para desarrollar! 🚀**

Si algo no funciona, revisa `SETUP.md` para instrucciones detalladas.
