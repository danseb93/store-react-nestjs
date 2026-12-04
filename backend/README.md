# Store API

API de la tienda, construida con NestJS, TypeScript, Prisma y PostgreSQL.
Gestiona productos, clientes, inventario, checkout, pagos con Wompi y entregas.

Esta página es la guía rápida del backend. La referencia completa de endpoints,
modelo de datos, variables, pagos y pruebas está en
[docs/backend.md](../docs/backend.md).

## Requisitos

- Node.js y npm.
- PostgreSQL 16 o Docker Desktop con Compose.
- Credenciales Wompi de pruebas para completar pagos.

## Inicio local

Desde la raíz, inicia PostgreSQL:

```powershell
docker compose up -d db
```

Desde `backend/`, crea y configura el archivo local de variables:

```powershell
Copy-Item .env.example .env
```

Si ejecutas NestJS en Windows, `DATABASE_URL` debe apuntar a
`localhost:5432` (no al host Docker `db`). Después, instala dependencias,
prepara el esquema y los productos de prueba, y levanta la API:

```powershell
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run start:dev
```

## API y Swagger

- API base: [http://localhost:3000/api/v1](http://localhost:3000/api/v1)
- Swagger: [http://localhost:3000/docs](http://localhost:3000/docs)
- OpenAPI JSON: [http://localhost:3000/docs-json](http://localhost:3000/docs-json)

Swagger usa autenticación básica. En `.env.example`, las credenciales locales
predeterminadas son:

| Usuario | Contraseña |
|---|---|
| `admin` | `Test1234@` |

Son credenciales solo para desarrollo: cámbialas antes de compartir o exponer el
servicio.

## Seed del catálogo

`npm run db:seed` carga o restaura los 100 productos del catálogo de desarrollo,
con sus descripciones, precios, cantidades e imágenes. El comando usa
`prisma/seed.ts`; al repetirlo se restablecen los valores base, incluido el
stock. Consulta [cómo funciona el seed](../docs/backend.md#prisma) antes de
ejecutarlo.

## Más información

- [Referencia completa del backend](../docs/backend.md)
- [Endpoints y modelo de datos](../docs/backend.md#endpoints)
- [Flujo de pago y Wompi](../docs/backend.md#flujo-de-pago-con-tarjeta)
- [Guía principal y Docker Compose](../README.md)
