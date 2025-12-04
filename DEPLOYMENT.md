# 🚀 Deployment Checklist - Davivienda E-commerce

Lista de verificación para deployment a producción.

---

## 🔒 Pre-Deployment (Seguridad)

### Variables de Entorno

- [ ] `JWT_SECRET` generado con `openssl rand -base64 32`
- [ ] `DATABASE_URL` apunta a DB de producción
- [ ] `NODE_ENV` configurado a `"production"`
- [ ] `NEXT_PUBLIC_APP_URL` configurado con dominio real
- [ ] `.env` agregado a `.gitignore` (verificar que no se sube)
- [ ] Variables de entorno configuradas en plataforma de hosting

### Base de Datos

- [ ] PostgreSQL en producción configurado (Railway/Supabase/AWS RDS)
- [ ] Connection pooling habilitado (Prisma Data Proxy o PgBouncer)
- [ ] SSL habilitado en conexión (`?sslmode=require`)
- [ ] Backups automáticos configurados
- [ ] Contraseña de DB segura (mínimo 20 caracteres)

### Seguridad

- [ ] CORS configurado correctamente
- [ ] Rate limiting implementado (opcional: Upstash Rate Limit)
- [ ] Helmet.js o equivalent headers configurados
- [ ] CSP (Content Security Policy) configurado
- [ ] SameSite cookies configuradas (`"lax"` o `"strict"`)
- [ ] HTTPS forzado en producción

---

## 📦 Build & Dependencies

### Verificaciones Previas

```bash
# Linter sin errores
npm run lint

# Build exitoso
npm run build

# Prisma generate exitoso
npx prisma generate

# Dependencias actualizadas (verificar vulnerabilidades)
npm audit
```

Checklist:
- [ ] `npm run lint` pasa sin errores
- [ ] `npm run build` completa exitosamente
- [ ] No hay dependencias con vulnerabilidades críticas
- [ ] Todas las migraciones de Prisma aplicadas

---

## ☁️ Deployment a Vercel

### 1. Preparación

```bash
# Instalar Vercel CLI (opcional)
npm install -g vercel

# Login
vercel login
```

### 2. Configurar Proyecto

- [ ] Crear proyecto en vercel.com
- [ ] Conectar repositorio Git
- [ ] Configurar framework preset: **Next.js**
- [ ] Build command: `npm run build`
- [ ] Output directory: `.next`

### 3. Variables de Entorno en Vercel

Settings → Environment Variables:

```
DATABASE_URL=postgresql://...
JWT_SECRET=...
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://tu-dominio.vercel.app
```

- [ ] Todas las variables configuradas
- [ ] Variables marcadas como **Production**, **Preview**, **Development** según necesidad

### 4. Deploy

```bash
# Deploy automático con Git push
git push origin main

# O deploy manual
vercel --prod
```

- [ ] Deploy exitoso
- [ ] Health check: `https://tu-app.vercel.app/api/auth/me` responde

---

## 🗄️ Database Setup (Railway)

### 1. Crear Database

1. Ir a railway.app
2. New Project → Provision PostgreSQL
3. Copiar `DATABASE_URL`

### 2. Aplicar Migraciones

```bash
# Configurar DATABASE_URL en terminal
export DATABASE_URL="postgresql://..."

# Aplicar migraciones
npx prisma migrate deploy

# (Opcional) Seed de datos
npx prisma db seed
```

- [ ] Migraciones aplicadas exitosamente
- [ ] Tablas creadas correctamente
- [ ] Conexión desde Vercel funciona

---

## ✅ Post-Deployment Verification

### Functional Testing

```bash
# Health check
curl https://tu-app.vercel.app/api/auth/me

# Registro
curl -X POST https://tu-app.vercel.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123!"}'

# Login
curl -X POST https://tu-app.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123!"}'
```

Checklist:
- [ ] Homepage carga correctamente
- [ ] Registro de usuario funciona
- [ ] Login funciona
- [ ] Productos se cargan
- [ ] Carrito funciona
- [ ] Checkout funciona
- [ ] No hay errores en consola

### Performance Testing

- [ ] Lighthouse score > 90 (Performance)
- [ ] Time to First Byte < 600ms
- [ ] First Contentful Paint < 1.8s
- [ ] Largest Contentful Paint < 2.5s

Herramientas:
- PageSpeed Insights
- WebPageTest
- Vercel Analytics

---

## 📊 Monitoring Setup

### Sentry (Error Tracking)

```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

- [ ] Sentry configurado
- [ ] DSN agregado a variables de entorno
- [ ] Errores se trackean correctamente

### Vercel Analytics

- [ ] Vercel Analytics habilitado en dashboard
- [ ] Web Vitals monitoreados

### Database Monitoring

- [ ] Prisma Studio accesible (no en prod!)
- [ ] Logs de queries habilitados
- [ ] Alertas de performance configuradas

---

## 🔄 CI/CD Pipeline (GitHub Actions)

Crear `.github/workflows/ci.yml`:

```yaml
name: CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run lint

  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx prisma generate
      - run: npm run build
```

- [ ] CI pipeline configurado
- [ ] Tests automáticos (si implementados)
- [ ] Build verification en cada push

---

## 📝 Documentation Updates

- [ ] README actualizado con URL de producción
- [ ] Variables de entorno documentadas
- [ ] Credenciales de admin de producción guardadas de forma segura
- [ ] Changelog creado (si hay versiones)

---

## 🎉 Go-Live Checklist

### Pre-Launch

- [ ] Todas las features testeadas en staging
- [ ] Performance optimizada
- [ ] SEO metadata configurado
- [ ] Favicon y logos configurados
- [ ] Términos de servicio y privacidad (si aplica)
- [ ] GDPR compliance (si aplica)

### Launch

- [ ] DNS configurado (si dominio custom)
- [ ] SSL certificado válido
- [ ] Monitoring activo
- [ ] Backup strategy implementada
- [ ] Rollback plan documentado

### Post-Launch

- [ ] Monitorear errores primeras 24h
- [ ] Verificar logs de servidor
- [ ] Revisar métricas de performance
- [ ] Notificar a stakeholders

---

## 🚨 Rollback Plan

Si algo sale mal:

```bash
# Vercel: Revertir a deployment anterior
vercel rollback <deployment-url>

# Database: Revertir migración
npx prisma migrate resolve --rolled-back <migration-name>
```

- [ ] Plan de rollback documentado
- [ ] Backups de DB recientes disponibles
- [ ] Comando de rollback testeado en staging

---

## 📈 Scaling Considerations

### Cuando tráfico crece:

- [ ] Implementar Redis cache (Upstash)
- [ ] Database read replicas
- [ ] CDN para assets (Cloudflare)
- [ ] Rate limiting agresivo
- [ ] API caching (stale-while-revalidate)

---

## 🔐 Security Audit

### Pre-Production Security Check

- [ ] Dependencias sin vulnerabilidades críticas (`npm audit`)
- [ ] Secrets no comiteados en Git (`git secrets` o Gitleaks)
- [ ] OWASP Top 10 revisado
- [ ] Penetration testing (si es crítico)
- [ ] Rate limiting configurado
- [ ] Input sanitization verificado
- [ ] SQL injection protected (Prisma ORM ✅)
- [ ] XSS protection (React ✅)
- [ ] CSRF protection (SameSite cookies ✅)

---

## 📞 Support & Maintenance

### Post-Launch

- [ ] Canal de soporte configurado
- [ ] Sistema de tickets (opcional)
- [ ] Documentación de troubleshooting
- [ ] On-call schedule (si aplica)
- [ ] Alertas configuradas (Slack/Email)

---

## ✅ Final Checklist

Antes de hacer el deployment final a producción:

- [ ] Todas las secciones de este checklist completadas
- [ ] Tests manuales exitosos
- [ ] Performance aceptable
- [ ] Seguridad auditada
- [ ] Monitoring configurado
- [ ] Backups automáticos activos
- [ ] Rollback plan documentado
- [ ] Stakeholders notificados

---

**¡Listo para producción! 🚀**

---

## 📚 Referencias

- [Vercel Deployment Docs](https://vercel.com/docs)
- [Prisma Production Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization/connection-management)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
