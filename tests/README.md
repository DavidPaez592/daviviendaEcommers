# 🧪 Testing - Davivienda E-commerce

## 📋 Resumen de Tests

Este proyecto incluye un suite completo de tests utilizando **Vitest** y **Testing Library**.

### ✅ Tests Implementados

| Categoría | Archivos | Tests | Estado |
|-----------|----------|-------|--------|
| **Validaciones** | 3 | 24 | ✅ 100% |
| **Services** | - | - | ⏳ Pendiente |
| **API Routes** | - | - | ⏳ Pendiente |
| **E2E** | - | - | ⏳ Pendiente |

---

## 🚀 Comandos de Testing

```bash
# Ejecutar todos los tests
npm test

# Ejecutar tests en modo watch (útil durante desarrollo)
npm run test:watch

# Generar reporte de cobertura
npm run test:coverage

# Abrir UI interactiva de Vitest
npm run test:ui
```

---

## 📁 Estructura de Tests

```
tests/
├── setup.ts                              # Configuración global de tests
├── unit/
│   ├── validations/
│   │   ├── auth.validation.test.ts       # ✅ 7 tests
│   │   ├── cart.validation.test.ts       # ✅ 6 tests
│   │   └── product.validation.test.ts    # ✅ 11 tests
│   └── services/
│       ├── auth.service.test.ts          # ⏳ Pendiente
│       ├── cart.service.test.ts          # ⏳ Pendiente
│       ├── order.service.test.ts         # ⏳ Pendiente
│       └── product.service.test.ts       # ⏳ Pendiente
├── integration/
│   └── api/
│       ├── auth.test.ts                  # ⏳ Pendiente
│       ├── products.test.ts              # ⏳ Pendiente
│       ├── cart.test.ts                  # ⏳ Pendiente
│       └── orders.test.ts                # ⏳ Pendiente
└── e2e/
    └── checkout-flow.test.ts             # ⏳ Pendiente
```

---

## ✅ Tests de Validaciones (Implementados)

### 1. Product Validations (11 tests)

**Archivo:** `tests/unit/validations/product.validation.test.ts`

#### Tests del Schema de Creación:
- ✅ Valida producto válido con todos los campos
- ✅ Rechaza nombre con menos de 3 caracteres
- ✅ Rechaza precio negativo
- ✅ Rechaza stock negativo
- ✅ Rechaza URL de imagen inválida
- ✅ Acepta producto sin campos opcionales

#### Tests del Schema de Actualización:
- ✅ Permite actualizaciones parciales
- ✅ Valida campos actualizados

#### Tests del Schema de Query:
- ✅ Valida queries con filtros
- ✅ Aplica valores por defecto (limit: 20, offset: 0)
- ✅ Rechaza limit > 100

### 2. Auth Validations (7 tests)

**Archivo:** `tests/unit/validations/auth.validation.test.ts`

#### Tests de Registro:
- ✅ Valida registro válido con email, password y nombre
- ✅ Rechaza email inválido
- ✅ Rechaza contraseña corta (< 6 caracteres)
- ✅ Acepta registro sin nombre

#### Tests de Login:
- ✅ Valida credenciales válidas
- ✅ Rechaza email inválido
- ✅ Rechaza contraseña vacía

### 3. Cart Validations (6 tests)

**Archivo:** `tests/unit/validations/cart.validation.test.ts`

#### Tests de Agregar al Carrito:
- ✅ Valida adición válida con productId y quantity
- ✅ Rechaza cantidad cero
- ✅ Rechaza cantidad negativa
- ✅ Requiere campo quantity

#### Tests de Actualizar Carrito:
- ✅ Valida actualización de cantidad
- ✅ Rechaza cantidad menor a 1

---

## 📊 Resultados Actuales

```bash
$ npm test

 ✓ tests/unit/validations/cart.validation.test.ts (6 tests)
 ✓ tests/unit/validations/auth.validation.test.ts (7 tests)
 ✓ tests/unit/validations/product.validation.test.ts (11 tests)

 Test Files  3 passed (3)
      Tests  24 passed (24)
   Duration  447ms
```

---

## 🎯 Próximos Tests a Implementar

### 1. Tests de Services (Unitarios)

**Objetivo:** Validar lógica de negocio

- `AuthService`: register, login, getUserById
- `ProductService`: CRUD operations, checkStock
- `CartService`: addToCart, updateCartItem, clearCart
- `OrderService`: createOrderFromCart (transacciones)

### 2. Tests de Integración (API Routes)

**Objetivo:** Validar endpoints completos

- Auth: POST /api/auth/register, POST /api/auth/login
- Products: GET /api/products, POST /api/products (admin)
- Cart: POST /api/cart, PATCH /api/cart/[id]
- Orders: POST /api/orders, GET /api/orders/[id]

### 3. Tests E2E

**Objetivo:** Validar flujos completos de usuario

- Checkout Flow: Login → Add to cart → Checkout → Confirmation
- Admin Flow: Login as admin → Create product → Manage orders

---

## 🛠️ Configuración

### vitest.config.ts

```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'tests/', '.next/', '*.config.{js,ts}'],
    },
  },
})
```

### tests/setup.ts

```typescript
import { expect, afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom'

afterEach(() => {
  cleanup()
})

process.env.DATABASE_URL = 'file:./test.db'
process.env.NODE_ENV = 'test'
```

---

## 📝 Convenciones de Testing

### Estructura de Tests

```typescript
describe('ComponentName or ServiceName', () => {
  describe('methodOrFeature', () => {
    it('should do something specific', () => {
      // Arrange
      const input = { /* ... */ }
      
      // Act
      const result = functionToTest(input)
      
      // Assert
      expect(result).toBe(expected)
    })
  })
})
```

### Nomenclatura

- **Describe:** Nombre del componente/service/feature
- **It:** Descripción clara de qué hace el test (en inglés)
- **Variables:** Nombres descriptivos (input, result, expected)

---

## 🎓 Recursos

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [Vitest UI](https://vitest.dev/guide/ui.html)

---

## ✅ Checklist de Tests

- [x] Configuración de Vitest
- [x] Tests de validaciones Zod
- [x] Scripts en package.json
- [ ] Tests de Services
- [ ] Tests de API Routes
- [ ] Tests E2E
- [ ] Coverage > 80%

---

**Última actualización:** 14 de noviembre de 2025
