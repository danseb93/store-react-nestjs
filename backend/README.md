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
- El módulo `/api/v1/transactions` crea transacciones de tarjeta con Wompi, responde `PENDING` y permite consultar su estado desde el backend.
- La tokenización de tarjeta debe ocurrir directamente entre el navegador y Wompi; la API no recibe ni persiste PAN/CVC.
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
| `GET` | `/api/v1/transactions/acceptance` | Obtener contratos, enlaces y tokens vigentes de aceptación de Wompi |
| `POST` | `/api/v1/transactions` | Crear una transacción de tarjeta; responde `202 Accepted` con estado `PENDING` |
| `GET` | `/api/v1/transactions/:id` | Consultar desde el backend el estado actualizado de una transacción |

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
| `WOMPI_API_BASE_URL` | URL base del ambiente de Wompi | `https://sandbox.wompi.co/v1` |
| `WOMPI_PUBLIC_KEY` | Llave pública; se entrega al UI para tokenizar con Wompi | Llave de pruebas `pub_test_...` |
| `WOMPI_PRIVATE_KEY` | Llave privada usada exclusivamente por el backend | Llave de pruebas `prv_test_...` |
| `WOMPI_INTEGRITY_SECRET` | Secreto para la firma SHA-256 de integridad | Configurado en Wompi |

El `.env` local debe apuntar a `localhost` cuando NestJS se ejecuta directamente en el host:

```env
DATABASE_URL=postgresql://store_user:store_password@localhost:5432/store_db?schema=public
```

El nombre `db` solo se resuelve desde otros contenedores conectados a la red de Docker Compose; no se resuelve al ejecutar NestJS directamente en Windows.

Configura las credenciales de Wompi en `backend/.env` con llaves del entorno de pruebas (`test`) y `WOMPI_API_BASE_URL=https://sandbox.wompi.co/v1` para desarrollo. Para producción, usa `https://production.wompi.co/v1` junto con las llaves y el secreto `prod` correspondientes. Nunca expongas `WOMPI_PRIVATE_KEY` ni `WOMPI_INTEGRITY_SECRET` en el frontend, Swagger o repositorios públicos.

## Flujo de pago con tarjeta

1. El UI solicita `GET /api/v1/transactions/acceptance`. La respuesta contiene los dos contratos de Wompi (enlaces y tokens) y la llave pública del comercio.
2. El UI muestra ambos enlaces y requiere aceptación explícita e independiente de los dos documentos.
3. El UI tokeniza la tarjeta directamente con Wompi usando la llave pública y el flujo JWE de Wompi (`GET /tokens/keys/tokenization` y `POST /tokens/cards`). PAN y CVC no deben enviarse a esta API, guardarse, registrarse en logs ni incluirse en analítica. El UI conserva únicamente el token de tarjeta para la solicitud de pago.
4. El UI envía `POST /api/v1/transactions` con el token, cuotas, email, IDs/cantidades del carrito, dirección de envío, los dos tokens de aceptación y las confirmaciones de aceptación. No envía un monto: el backend interpreta `Product.price` en pesos COP, calcula el total desde Prisma, lo convierte a centavos y genera la firma de integridad.
5. El backend crea la transacción usando la llave privada de Wompi. La respuesta es `202 Accepted`; el estado inicial esperado es `PENDING`.
6. Mientras esté pendiente, el UI consulta `GET /api/v1/transactions/:id`. La consulta a Wompi usa la llave privada desde el backend; no se debe consultar Wompi directamente desde el navegador. El estado final puede ser `APPROVED`, `DECLINED`, `VOIDED` o `ERROR`.

El contrato de `/api/v1/transactions` es propio de la tienda y no es una copia del contrato de Wompi: `items` permite al servidor calcular el importe con precios confiables de Prisma; `cardToken` e `installments` se convierten en `payment_method`; y la dirección camelCase se transforma a `shipping_address` con los nombres snake_case de Wompi. El país se fija en `CO` y las indicaciones opcionales se envían como `address_line_2`. Los tokens `acceptanceToken` y `acceptPersonalAuth` se envían a Wompi como `acceptance_token` y `accept_personal_auth`; `acceptedTerms` y `acceptedPersonalData` solo prueban que el usuario marcó ambas casillas y no se reenvían. La API propia responde un DTO normalizado dentro de `{ success, data }`, no la respuesta cruda de Wompi.

Ejemplo del cuerpo de `POST /api/v1/transactions`:

```json
{
  "idempotencyKey": "2a0ed191-69da-4492-a3c1-c5c427918e60",
  "items": [
    { "productId": "clx9k2p4m000108l3a1b2c3d4", "quantity": 1 }
  ],
  "shippingAddress": {
    "country": "CO",
    "recipientName": "Pepe Perez",
    "phone": "573109999999",
    "addressLine": "Calle 34 # 56 - 78",
    "city": "Bogotá",
    "department": "Cundinamarca",
    "postalCode": "111111"
  },
  "customerEmail": "customer@example.com",
  "cardToken": "tok_test_example",
  "installments": 1,
  "acceptanceToken": "token-obtenido-de-transactions-acceptance",
  "acceptPersonalAuth": "token-obtenido-de-transactions-acceptance",
  "acceptedTerms": true,
  "acceptedPersonalData": true
}
```

`idempotencyKey` debe ser un UUID nuevo por intento de compra y reutilizarse cuando el UI reintente la misma solicitud. La referencia de Wompi se deriva de esa llave. El esquema persiste también la dirección de envío y no persiste el token de tarjeta ni datos PAN/CVC. Esta integración crea transacciones únicamente con `CARD`; los campos del método de pago y su token no se guardan, solo el tipo y las cuotas.

### Alcance PCI DSS

Esta integración evita que el backend reciba PAN/CVC, pero por sí sola **no certifica ni garantiza cumplimiento PCI DSS 4.0.1**. La tokenización directa desde una página propia puede mantener componentes del frontend dentro del alcance PCI. La clasificación SAQ aplicable, la seguridad de entrega de scripts, TLS, gestión de vulnerabilidades, controles operativos, monitoreo y validación deben revisarse con el adquirente/QSA y las obligaciones vigentes de Wompi. Si se busca reducir más el alcance, evalúa un checkout alojado por Wompi. No procesa datos reales de tarjeta en desarrollo.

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
