# 🏗️ Arquitectura Técnica - Davivienda E-commerce

Documento técnico detallado de la arquitectura del proyecto.

---

## 📐 Principios de Diseño

### SOLID Principles

1. **Single Responsibility**: Cada clase/función tiene una responsabilidad única
   - Services manejan lógica de negocio
   - Validations manejan schemas
   - API Routes manejan HTTP

2. **Open/Closed**: Abierto a extensión, cerrado a modificación
   - Nuevos módulos se agregan sin modificar existentes
   - Interfaces bien definidas entre capas

3. **Liskov Substitution**: Abstracciones consistentes
   - Todos los services siguen el mismo patrón
   - API responses usan mismo formato

4. **Interface Segregation**: Interfaces específicas
   - Hooks devuelven solo lo necesario
   - Types específicos por dominio

5. **Dependency Inversion**: Depender de abstracciones
   - Services usan Prisma client (abstracción)
   - Components usan hooks (abstracción)

### DRY (Don't Repeat Yourself)

- Validaciones Zod compartidas entre client/server
- API response utilities reutilizables
- Custom hooks para lógica común

### Separation of Concerns

Capas claramente definidas:
```
UI Layer → Application Layer → Domain Layer → Data Layer
```

---

## 🔄 Flujo de Datos

### Request Flow (Cliente → Servidor)

```
1. User Action
   ↓
2. React Component
   ↓
3. Custom Hook (useAuth, useCart, etc.)
   ↓
4. API Client (fetch wrapper)
   ↓
5. API Route (/api/*)
   ↓
6. Validation (Zod schema)
   ↓
7. Service Layer (business logic)
   ↓
8. Prisma Client
   ↓
9. PostgreSQL Database
```

### Response Flow (Servidor → Cliente)

```
1. Database Query Result
   ↓
2. Service Layer (transform data)
   ↓
3. API Route (format response)
   ↓
4. HTTP Response (JSON)
   ↓
5. API Client (parse response)
   ↓
6. React Query (cache & state)
   ↓
7. React Component (render UI)
```

---

## 🎨 Patrones de Diseño

### 1. Repository Pattern (implícito con Prisma)

```typescript
// Service actúa como repository
class ProductService {
  static async getProducts() {
    return prisma.product.findMany();
  }
}
```

### 2. Singleton Pattern

```typescript
// Prisma client singleton
export const prisma = globalForPrisma.prisma ?? new PrismaClient();
```

### 3. Factory Pattern

```typescript
// React Query client factory
const [queryClient] = useState(() => new QueryClient({...}));
```

### 4. Strategy Pattern (implícito)

```typescript
// Diferentes estrategias de autenticación (login, register)
AuthService.login()
AuthService.register()
```

### 5. Observer Pattern (React Query)

```typescript
// Components observe query state
const { data } = useQuery(['products']);
// Automatic re-render on data change
```

---

## 🔐 Capa de Seguridad

### Autenticación (JWT + Sessions)

```
1. User Login
   ↓
2. Verify Password (bcrypt.compare)
   ↓
3. Create Session (DB + JWT)
   ↓
4. Set httpOnly Cookie
   ↓
5. Return User Data
```

### Autorización (RBAC)

```typescript
// Middleware-style authorization
const { user } = await validateRequest();
if (!user) throw new AuthenticationError();
if (user.role !== "ADMIN") throw new AuthorizationError();
```

### Validación en Múltiples Capas

1. **Client-side**: React Hook Form + Zod (UX inmediata)
2. **API Route**: Zod schemas (seguridad)
3. **Service Layer**: Business rules
4. **Database**: Constraints y tipos

---

## 📊 Gestión de Estado

### Client State (React)

- Local component state: `useState`
- Form state: React Hook Form

### Server State (React Query)

```typescript
// Cache configuration
{
  staleTime: 60000,      // 1 min
  cacheTime: 300000,     // 5 min
  refetchOnMount: true,
  refetchOnWindowFocus: false
}
```

**Cache Keys Strategy:**
```typescript
['auth', 'me']              // User session
['products']                // All products
['products', filters]       // Filtered products
['products', id]            // Single product
['cart']                    // User cart
['orders']                  // User orders
['orders', id]              // Single order
```

---

## 🗄️ Database Schema Design

### Relaciones

```
User (1) ←→ (N) Session
User (1) ←→ (N) Order
User (1) ←→ (N) CartItem

Product (1) ←→ (N) OrderItem
Product (1) ←→ (N) CartItem

Order (1) ←→ (N) OrderItem
```

### Índices Estratégicos

```prisma
@@index([email])                    // User lookup
@@index([userId])                   // User's data
@@index([userId, productId])        // Cart uniqueness
@@index([userId, status])           // Order filtering
@@index([isActive, category])       // Product search
```

### Transacciones Atómicas

**Checkout Flow:**
```typescript
await prisma.$transaction(async (tx) => {
  // 1. Verify stock
  // 2. Create order
  // 3. Decrement stock
  // 4. Clear cart
});
```

Garantiza:
- ✅ Atomicidad (todo o nada)
- ✅ Consistencia (no overselling)
- ✅ Isolation (sin race conditions)
- ✅ Durability (cambios permanentes)

---

## 🚀 Performance Optimizations

### 1. Database Level

- **Índices**: Queries rápidas en campos comunes
- **Select specific fields**: No traer datos innecesarios
- **Transacciones**: Batch operations

### 2. API Level

- **Pagination**: Limit/offset en queries
- **Filtering**: WHERE clauses optimizados
- **Caching headers**: ETag, Cache-Control

### 3. Client Level

- **React Query cache**: Reduce llamadas al servidor
- **Optimistic updates**: UX instantánea
- **Code splitting**: Next.js automático
- **Image optimization**: next/image

### 4. Network Level

- **HTTP/2**: Multiplexing
- **Compression**: gzip/brotli
- **CDN**: Vercel Edge Network

---

## 🧪 Testing Strategy

### Unit Tests (Pendiente)

```typescript
// Services
describe('CartService', () => {
  it('should add item to cart', async () => {
    const result = await CartService.addToCart(userId, productId, 1);
    expect(result.quantity).toBe(1);
  });
  
  it('should throw error on insufficient stock', async () => {
    await expect(
      CartService.addToCart(userId, productId, 999)
    ).rejects.toThrow(InsufficientStockError);
  });
});
```

### Integration Tests (Pendiente)

```typescript
// API Routes
describe('POST /api/cart', () => {
  it('should add item with valid session', async () => {
    const response = await fetch('/api/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity: 1 }),
      headers: { Cookie: sessionCookie }
    });
    expect(response.status).toBe(201);
  });
});
```

### E2E Tests (Pendiente)

```typescript
// Playwright/Cypress
test('complete checkout flow', async ({ page }) => {
  await page.goto('/login');
  await page.fill('[name=email]', 'test@test.com');
  await page.fill('[name=password]', 'Test123!');
  await page.click('button[type=submit]');
  
  await page.goto('/products');
  await page.click('text=Add to cart');
  
  await page.goto('/cart');
  await page.click('text=Checkout');
  
  await expect(page).toHaveURL('/orders');
});
```

---

## 📦 Deployment Architecture

### Recomendación: Vercel + Railway

```
┌─────────────────┐
│   Vercel CDN    │ ← Edge Network
└────────┬────────┘
         │
┌────────▼────────┐
│  Next.js App    │ ← Serverless Functions
│  (Vercel)       │
└────────┬────────┘
         │
┌────────▼────────┐
│   PostgreSQL    │ ← Managed Database
│   (Railway)     │
└─────────────────┘
```

**Ventajas:**
- ✅ Auto-scaling
- ✅ Zero-downtime deployments
- ✅ Global CDN
- ✅ SSL automático
- ✅ Logs y monitoring

---

## 🔄 CI/CD Pipeline (Sugerido)

```yaml
# .github/workflows/ci.yml
name: CI/CD

on: [push, pull_request]

jobs:
  test:
    - Run linter
    - Run type check
    - Run unit tests
    - Run integration tests
  
  deploy:
    - Build production
    - Run migrations
    - Deploy to Vercel
```

---

## 📈 Monitoring & Observability

### Logs

```typescript
// Structured logging
console.log({
  level: 'info',
  action: 'order_created',
  userId,
  orderId,
  total,
  timestamp: new Date().toISOString()
});
```

### Metrics (Sugerido)

- Request count
- Response time (p50, p95, p99)
- Error rate
- Database query time
- Cart conversion rate

### Herramientas Recomendadas

- **Sentry**: Error tracking
- **Vercel Analytics**: Web vitals
- **Prisma Pulse**: Database changes
- **LogRocket**: Session replay

---

## 🔮 Escalabilidad Futura

### Horizontal Scaling

- ✅ Stateless API (serverless-ready)
- ✅ Database pooling (PgBouncer)
- ✅ Redis cache layer (opcional)

### Vertical Scaling

- Database read replicas
- Caching layer (Redis/Memcached)
- CDN para assets estáticos

### Microservices (si crece mucho)

```
┌──────────────┐
│   API Gateway │
└───────┬──────┘
        │
    ┌───┴───┬───────┬──────────┐
    │       │       │          │
┌───▼──┐ ┌──▼──┐ ┌──▼──┐  ┌───▼────┐
│ Auth │ │ Cart│ │Order│  │Product │
└──────┘ └─────┘ └─────┘  └────────┘
```

---

## 💡 Best Practices Aplicadas

1. ✅ **TypeScript estricto**: No any, types explícitos
2. ✅ **Error handling**: Custom errors, try-catch
3. ✅ **Validación**: Zod en todas las entradas
4. ✅ **Seguridad**: HTTPS, httpOnly cookies, RBAC
5. ✅ **Performance**: Índices, pagination, cache
6. ✅ **Mantenibilidad**: Arquitectura modular, DRY, SOLID
7. ✅ **Testing-ready**: Inyección de dependencias, mocks fáciles
8. ✅ **Documentación**: README, SETUP, ARCHITECTURE

---

**Este proyecto está diseñado para escalar de startup a enterprise manteniendo calidad de código y arquitectura limpia.**
