# Store API

Backend de la tienda desarrollado con NestJS y TypeScript. Expone el estado de la API y operaciones CRUD para productos, persistidas con Prisma en PostgreSQL.

## Tecnologías

- NestJS 12
- TypeScript
- Prisma 7
- PostgreSQL 16
- Swagger/OpenAPI
- Docker Compose
- Jest y Supertest
- Oxlint

## Estado actual

- La API está disponible en `/api/v1`.
- La documentación Swagger está disponible en `/docs` con autenticación básica.
- El CRUD de productos está implementado en `/api/v1/products`.
- El modelo `Transaction` existe en el esquema de Prisma, pero no hay módulo, controlador ni endpoint de pagos/transacciones implementado.
- No hay migraciones versionadas en `prisma/`; el esquema se sincroniza localmente con `prisma db push`.

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/v1` | Estado general de la API |
| `GET` | `/api/v1/products` | Obtener productos paginados; acepta `page`, `limit`, `name`, `minPrice` y `maxPrice` |
| `GET` | `/api/v1/products/:id` | Obtener un producto por ID |
| `POST` | `/api/v1/products` | Crear un producto |
| `PATCH` | `/api/v1/products/:id` | Actualizar un producto |
| `DELETE` | `/api/v1/products/:id` | Eliminar un producto |

La documentación Swagger permite probar las operaciones desde `/docs`.

## Requisitos

- Node.js y npm
- Docker con Docker Compose
- PostgreSQL 16, si no se usa Docker

## Configuración local

Desde la raíz del proyecto:

```bash
docker compose up -d db
```

El contenedor expone PostgreSQL en `localhost:5432` con los valores predeterminados de `docker-compose.yml`:

- Usuario: `store_user`
- Contraseña: `store_password`
- Base de datos: `store_db`

Instalar dependencias y preparar la base de datos:

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run start:dev
```

La aplicación escucha en `http://localhost:3000/api/v1` y Swagger en `http://localhost:3000/docs`.

## Variables de entorno

El backend utiliza [`.env`](.env). Los valores incluidos son adecuados para desarrollo local.

| Variable | Propósito | Valor local |
|---|---|---|
| `PORT` | Puerto HTTP | `3000` |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `CORS_ORIGIN` | Orígenes permitidos por CORS | Frontend local en `5173` |
| `DATABASE_URL` | Conexión a PostgreSQL | Base local `store_db` |
| `DATABASE_MAX_POOL_SIZE` | Máximo de conexiones Prisma | `10` |
| `DATABASE_CONNECTION_TIMEOUT_MS` | Timeout de conexión | `5000` |
| `DATABASE_IDLE_TIMEOUT_MS` | Timeout de conexiones inactivas | `30000` |
| `SWAGGER_USER` | Usuario básico de `/docs` | `admin` |
| `SWAGGER_PASSWORD` | Contraseña básica de `/docs` | Solo valor de desarrollo |

El `.env` local debe apuntar a `localhost` cuando NestJS se ejecuta directamente en el host:

```env
DATABASE_URL=postgresql://store_user:store_password@localhost:5432/store_db?schema=public
```

El nombre `db` solo se resuelve desde otros contenedores conectados a la red de Docker Compose; no se resuelve al ejecutar NestJS directamente en Windows.

## Comandos

```bash
npm run build       # Compilar
npm run start       # Ejecutar una vez
npm run start:dev   # Ejecutar con recarga
npm run start:debug # Ejecutar con depurador y recarga
npm run start:prod  # Ejecutar la compilación
npm run lint        # Analizar src y test
npm run format      # Formatear TypeScript
npm test            # Ejecutar pruebas unitarias
npm run test:e2e    # Ejecutar pruebas end-to-end
npm run test:cov    # Generar cobertura
```

## Prisma

```bash
npx prisma generate
npx prisma db push
npx prisma studio
```

`npx prisma db push` es el procedimiento representado por el proyecto actual; no existe una carpeta `prisma/migrations`.
