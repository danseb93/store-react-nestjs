# Store API — referencia técnica

Backend de la tienda desarrollado con NestJS y TypeScript. Expone CRUD de productos y usuarios, administración de stock y entregas, y checkout con Wompi. Prisma persiste los datos en PostgreSQL.

> Para iniciar rápido el backend, usa el [README del backend](../backend/README.md).
> Esta página conserva su referencia técnica completa.

Para iniciar toda la tienda (frontend, backend y PostgreSQL) con Docker Compose,
consulta la [guía general del proyecto](../README.md). Este documento se enfoca
en la API, sus contratos, la persistencia, la integración de pagos y las
pruebas.

## Contenido

- [Tecnologías y estado actual](#tecnologías)
- [Endpoints y contrato de clientes](#endpoints)
- [Modelo de datos](#modelo-de-datos)
- [Configuración local y Docker](#configuración-local)
- [Variables de entorno](#variables-de-entorno)
- [Flujo de pago con tarjeta](#flujo-de-pago-con-tarjeta)
- [Comandos, pruebas y Prisma](#comandos)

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
- Los perfiles de clientes se administran en `/api/v1/users`; las transacciones conservan una instantánea de los datos usados al comprar.
- El stock se consulta y actualiza en `/api/v1/products/:id/stock`; el checkout reserva unidades de forma atómica.
- El módulo `/api/v1/transactions` crea transacciones de tarjeta con Wompi, responde `PENDING` y permite consultar su estado desde el backend.
- La cotización, el IVA (19 %) y el envío nacional se calculan en el servidor; cada intento reserva inventario antes de llamar a Wompi.
- Los artículos y sus precios se guardan como instantánea; una entrega se genera solo después de la aprobación del pago.
- Los datos de identificación y contacto del comprador se envían a Wompi y se conservan en `Transaction.customer_data`; no se almacenan datos de tarjeta ni su token.
- La tarjeta se cifra en el navegador como JWE; la API recibe el JWE de forma transitoria y lo reenvía a Wompi sin descifrarlo, guardarlo ni registrarlo. PAN/CVC en texto claro no deben llegar a esta API.
- No hay migraciones versionadas en `prisma/`; el esquema se sincroniza localmente con `prisma db push`.

## Endpoints

| Método | Ruta | Contrato |
|---|---|---|
| `GET` | `/api/v1` | Estado general de la API |
| `GET` | `/api/v1/products` | Lista paginada; filtros `page`, `limit`, `name`, `minPrice`, `maxPrice` |
| `GET` | `/api/v1/products/:id` | Producto por ID |
| `POST` | `/api/v1/products` | Crear producto: `name`, `description`, `quantity`, `price`, `images?` |
| `PATCH` | `/api/v1/products/:id` | Actualizar parcialmente un producto |
| `DELETE` | `/api/v1/products/:id` | Eliminar un producto |
| `GET` | `/api/v1/products/:id/stock` | Consultar `{ productId, quantity, updatedAt }` |
| `PATCH` | `/api/v1/products/:id/stock` | Establecer stock disponible: `{ "quantity": 12 }` |
| `GET` | `/api/v1/users` | Lista paginada; filtros exactos `email` y parcial `fullName` |
| `GET` | `/api/v1/users/by-email?email=...` | Buscar perfil por correo exacto (para reutilizarlo en checkout) |
| `GET` | `/api/v1/users/:id` | Consultar perfil |
| `POST` | `/api/v1/users` | Crear perfil: `fullName`, `email`, `phoneNumber`, `legalId`, `legalIdType` |
| `PATCH` | `/api/v1/users/:id` | Actualizar parcialmente el perfil |
| `DELETE` | `/api/v1/users/:id` | Eliminar perfil; conserva instantáneas de transacciones y desvincula `userId` |
| `GET` | `/api/v1/transactions/acceptance` | Obtener contratos, enlaces, tokens vigentes y llave pública Wompi |
| `GET` | `/api/v1/transactions/tokenization-key` | Obtener desde el backend la llave pública de cifrado de tokenización |
| `POST` | `/api/v1/transactions/tokenize-card` | Reenviar a Wompi un JWE cifrado en el navegador y obtener el token |
| `POST` | `/api/v1/transactions/quote` | Cotizar artículos, IVA y envío nacional con precios y stock actuales |
| `POST` | `/api/v1/transactions` | Crear transacción de tarjeta; responde `202 Accepted` y `PENDING` |
| `GET` | `/api/v1/transactions/:id` | Consultar desde el backend el estado actualizado y el `userId` asociado |
| `GET` | `/api/v1/deliveries?page=1&limit=10&status=READY` | Lista paginada de entregas; filtro opcional por estado |
| `GET` | `/api/v1/deliveries/:transactionId` | Consultar la entrega vinculada a una transacción aprobada |
| `PATCH` | `/api/v1/deliveries/:transactionId/status` | Avanzar estado: `PREPARING`, `SHIPPED`, `DELIVERED` o `CANCELLED` |

Las respuestas exitosas siguen `{ statusCode, success, message, data }`; las listas incluyen `pagination`. Los errores usan el formato HTTP de Nest `{ statusCode, message, error }` (la validación incluye los mensajes de campo). DTOs y `ValidationPipe` validan cuerpos y consultas. Errores relevantes: `400` entrada inválida, `404` recurso inexistente, `409` correo duplicado, stock insuficiente, cotización vencida o transición de entrega no permitida; errores del proveedor Wompi se devuelven como `502`/`504`.

Swagger interactivo: [`http://localhost:3000/docs`](http://localhost:3000/docs). El JSON OpenAPI está en [`http://localhost:3000/docs-json`](http://localhost:3000/docs-json). Ambos requieren `SWAGGER_USER` y `SWAGGER_PASSWORD` de `backend/.env`; al copiar `.env.example`, los valores son `admin` y `Test1234@`. Son credenciales solo para desarrollo; cámbialas antes de exponer el servicio. No hay una instancia pública configurada en este repositorio.

### Flujo y contrato de clientes

1. Busca el perfil con `GET /api/v1/users/by-email?email=...`. Si no existe, créalo con `POST /api/v1/users`; si existe, actualízalo con `PATCH /api/v1/users/:id`. El email es único.
2. Cotiza con `POST /api/v1/transactions/quote`.
3. Envía `userId`, artículos, cotización, dirección de entrega y datos de pago a `POST /api/v1/transactions`. El servidor obtiene la identidad y correo vigentes del usuario y los guarda como instantánea junto con la dirección; cambios o eliminación posteriores del perfil no modifican transacciones anteriores.
4. Cuando Wompi aprueba el pago, se genera la entrega con la instantánea de envío. La consulta de entrega devuelve `404` hasta que exista una entrega aprobada. Solo se permiten transiciones `READY → PREPARING → SHIPPED → DELIVERED`; `READY` y `PREPARING` también pueden pasar a `CANCELLED`.

El esquema contiene PII y esta API no aplica autenticación/autorización en sus rutas REST. La autenticación básica de Swagger solo protege `/docs` y `/docs-json`, no las operaciones de usuarios, entregas o stock. Restringe esas rutas antes de exponer el servicio a Internet o usar datos reales.

### Modelo de datos

```mermaid
erDiagram
  USER o|--o{ TRANSACTION : "userId opcional"
  TRANSACTION ||--|{ TRANSACTION_ITEM : contiene
  TRANSACTION ||--o| DELIVERY : genera_al_aprobarse
  PRODUCT {
    string id PK
    string name
    string description
    int quantity
    float price
    string[] images
  }
  USER {
    string id PK
    string fullName
    string email UK
    string phoneNumber
    string legalId
    string legalIdType
  }
  TRANSACTION {
    string id PK
    string userId FK
    int amountInCents
    string status
    string customerEmail "instantánea"
    json customerData "instantánea"
    json shippingAddress "instantánea"
  }
  TRANSACTION_ITEM {
    string id PK
    string transactionId FK
    string productId "referencia histórica"
    string productName "instantánea"
    int quantity
    int unitPriceInCents
    int lineTotalInCents
  }
  DELIVERY {
    string id PK
    string transactionId FK_UK
    string status
    string recipientName
    string addressLine1
    string addressLine2
    string city
    string region
  }
```

`Product.quantity` representa unidades disponibles: la compra reserva cantidades antes de llamar a Wompi; los intentos terminales no aprobados liberan la reserva. `TransactionItem.productId` es una referencia histórica sin FK para conservar el detalle aunque se elimine un producto. `Transaction.userId` usa `ON DELETE SET NULL`; `customerEmail`, `customerData`, `shippingAddress`, artículos y entrega son instantáneas.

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
npm run db:seed
npm run start:dev
```

La aplicación escucha en `http://localhost:3000/api/v1` y Swagger en `http://localhost:3000/docs`.

### Backend en Docker Compose

Para ejecutar los tres servicios de la tienda juntos, incluidos la creación de
los archivos `.env`, la inicialización de la base de datos y el seed, sigue la
[guía Docker del proyecto](../README.md#iniciar-todo-el-proyecto-con-docker).

Para ejecutar también el backend en un contenedor, configura `backend/.env` con
`DATABASE_URL` apuntando al servicio `db` (no a `localhost`):

```env
DATABASE_URL=postgresql://store_user:store_password@db:5432/store_db?schema=public
```

Desde la raíz del proyecto, ejecuta:

```bash
docker compose up --build backend
```

La imagen genera Prisma Client y compila NestJS durante el build. En
`NODE_ENV=development`, el comando de inicio ejecuta `npx prisma db push`,
`npm run db:seed` y luego `npm run start:dev`; Compose espera a que PostgreSQL
esté saludable antes de iniciar el backend. El seed se vuelve a aplicar cada
vez que el contenedor backend arranca y restablece los campos y el stock de los
100 productos incluidos. El código de arranque no ejecuta esos pasos en
producción: allí usa `npm run start:prod`. El servicio de Compose monta el
código fuente y está pensado para desarrollo; en producción, ejecuta la imagen
sin esos bind mounts y configura `NODE_ENV=production`.

El proyecto aún no tiene migraciones versionadas. Para los despliegues de
producción, sincroniza el esquema mediante el proceso operativo correspondiente;
no uses el seed de desarrollo.

## Variables de entorno

El backend utiliza `backend/.env`; puedes crearlo a partir de
[`backend/.env.example`](../backend/.env.example). Los valores de ejemplo son
adecuados solo para desarrollo local.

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
| `CHECKOUT_TAX_RATE` | Tasa de IVA aplicada al subtotal de productos | `0.19` |
| `CHECKOUT_DELIVERY_FEE_COP` | Tarifa nacional fija de envío en pesos COP | `20000` |
| `CHECKOUT_RESERVATION_TTL_MINUTES` | Tiempo máximo de una reserva sin transacción de Wompi reconciliable | `30` |

El `.env` local debe apuntar a `localhost` cuando NestJS se ejecuta directamente en el host:

```env
DATABASE_URL=postgresql://store_user:store_password@localhost:5432/store_db?schema=public
```

El nombre `db` solo se resuelve desde otros contenedores conectados a la red de Docker Compose; no se resuelve al ejecutar NestJS directamente en Windows.

Configura las credenciales de Wompi en `backend/.env` con llaves del entorno de pruebas (`test`) y `WOMPI_API_BASE_URL=https://sandbox.wompi.co/v1` para desarrollo. Para producción, usa `https://production.wompi.co/v1` junto con las llaves y el secreto `prod` correspondientes. Nunca expongas `WOMPI_PRIVATE_KEY` ni `WOMPI_INTEGRITY_SECRET` en el frontend, Swagger o repositorios públicos.

## Flujo de pago con tarjeta

1. Al abrir el checkout, el UI solicita `GET /api/v1/transactions/acceptance`. El backend consulta los datos del comercio en Wompi usando `WOMPI_PUBLIC_KEY` internamente y devuelve los enlaces a los términos y a la autorización de datos personales junto con sus tokens de aceptación; la llave del comercio no se expone al frontend. Los enlaces son para leer los documentos; los tokens se envían después al crear el cobro.
2. El UI muestra ambos enlaces y requiere aceptación explícita e independiente de los dos documentos.
3. Antes de mostrar el resumen, el UI envía los IDs/cantidades a `POST /api/v1/transactions/quote`. El backend devuelve el subtotal, el IVA (19 %), el envío nacional y el total exacto, todos en centavos; esto solo cotiza, todavía no cobra.
4. Cuando el cliente confirma el resumen, el UI obtiene del backend la llave JWE de Wompi (`GET /api/v1/transactions/tokenization-key`), cifra la tarjeta en el navegador y envía únicamente ese JWE a `POST /api/v1/transactions/tokenize-card`. El backend lo reenvía a Wompi (`POST /tokens/cards`) sin descifrarlo, guardarlo ni registrarlo; la llave de autorización es la pública del comercio. El nombre de tarjeta debe tener al menos 5 caracteres después de quitar espacios; el frontend lo valida antes de continuar. PAN/CVC en texto claro no deben enviarse a esta API, guardarse, registrarse en logs ni incluirse en analítica. Wompi responde con `tok_...`; tokenizar todavía no cobra.
5. Después, el UI busca el perfil con `GET /api/v1/users/by-email`; lo crea con `POST /api/v1/users` o lo actualiza con `PATCH /api/v1/users/:id`. El correo se normaliza en minúsculas.
6. El UI envía `POST /api/v1/transactions` con `userId`, total cotizado, token de tarjeta, cuotas, IDs/cantidades, dirección de envío, tokens de aceptación y confirmaciones. Este es el paso que solicita el cobro. El backend obtiene los datos actuales del perfil, vuelve a calcular el total y rechaza la solicitud si la cotización cambió.
7. El backend persiste el intento `PENDING`, reserva cantidades con actualizaciones condicionales atómicas y guarda instantáneas de usuario, dirección, artículos y precios antes de contactar a Wompi. La llave de idempotencia identifica al intento y se reutiliza sin iniciar un segundo cobro en reintentos.
8. El UI consulta `GET /api/v1/transactions/:id`, que reconcilia el estado con Wompi por ID o referencia. Al aprobarse, se crea la entrega; al rechazarse, anularse o expirar, se libera la reserva de inventario. No se debe consultar Wompi directamente desde el navegador.

### Diagrama del checkout y pago

```mermaid
flowchart TD
  A[UI solicita acceptance] --> B[Backend obtiene documentos y tokens de Wompi]
  B --> C[UI muestra términos y autorización de datos]
  C --> D{¿Aceptó ambos documentos?}
  D -- No --> X[No se inicia el cobro]
  D -- Sí --> E[UI solicita cotización]
  E --> F[Backend calcula subtotal, IVA, envío y total]
  F --> G[UI muestra resumen y cliente confirma]
  G --> H[UI obtiene llave JWE y cifra la tarjeta en el navegador]
  H --> I[Backend reenvía el JWE a Wompi]
  I --> J[Wompi devuelve token de tarjeta]
  J --> K[UI busca el perfil por email]
  K --> L{¿Existe el perfil?}
  L -- No --> M[Crear perfil]
  L -- Sí --> N[Actualizar perfil]
  M --> O[UI envía POST transactions]
  N --> O
  O --> P[Backend recalcula el total y valida la cotización]
  P --> Q{¿Cotización vigente y stock disponible?}
  Q -- No --> R[Rechazar solicitud sin contactar a Wompi]
  Q -- Sí --> S[Guardar intento PENDING, instantáneas y reserva atómica]
  S --> T[Backend crea el cobro en Wompi con idempotencia]
  T --> U[UI consulta GET transactions/:id]
  U --> V[Backend reconcilia el estado con Wompi]
  V --> W{¿Estado terminal?}
  W -- No --> U
  W -- Aprobado --> Y[Crear entrega; conservar unidades vendidas]
  W -- Rechazado, anulado o expirado --> Z[Liberar reserva de inventario]
```

### Diagrama del ciclo de entrega

```mermaid
stateDiagram-v2
  [*] --> READY: Pago aprobado y entrega creada
  READY --> PREPARING
  READY --> CANCELLED
  PREPARING --> SHIPPED
  PREPARING --> CANCELLED
  SHIPPED --> DELIVERED
  DELIVERED --> [*]
  CANCELLED --> [*]
```

El contrato de `/api/v1/transactions` es propio de la tienda y no es una copia del contrato de Wompi: `userId` identifica el perfil; `items` permite calcular el importe con precios confiables de Prisma; `expectedAmountInCents` debe coincidir con la cotización; `cardToken` e `installments` se convierten en `payment_method`; y la dirección camelCase se transforma a `shipping_address` con nombres snake_case de Wompi. El país se fija en `CO` y las indicaciones opcionales se envían como `address_line_2`. Los datos personales se leen del usuario y se copian a la transacción como instantánea; una actualización posterior del perfil no altera compras previas. Los tokens `acceptanceToken` y `acceptPersonalAuth` se envían a Wompi como `acceptance_token` y `accept_personal_auth`; `acceptedTerms` y `acceptedPersonalData` solo prueban que el usuario marcó ambas casillas y no se reenvían. La API propia responde un DTO normalizado dentro de `{ success, data }`, no la respuesta cruda de Wompi.

`GET /api/v1/transactions/tokenization-key` consulta desde el servidor la llave pública de cifrado de `/tokens/keys/tokenization`. `POST /api/v1/transactions/tokenize-card` recibe solo un JWE compacto validado y lo reenvía a Wompi; no recibe PAN/CVC en claro ni persiste el payload.

Para una explicación visual de la diferencia entre llave pública del comercio, llave PEM de tokenización, JWE, token `tok_...` y transacción, consulta los diagramas de [Pago con tarjeta en la referencia del frontend](./frontend.md#pago-con-tarjeta).

Ejemplo de creación o actualización del perfil en `POST /api/v1/users`:

```json
{
  "fullName": "Pepe Perez",
  "email": "customer@example.com",
  "phoneNumber": "573109999999",
  "legalId": "1234567890",
  "legalIdType": "CC"
}
```

Ejemplo del cuerpo de `POST /api/v1/transactions`:

```json
{
  "idempotencyKey": "2a0ed191-69da-4492-a3c1-c5c427918e60",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "expectedAmountInCents": 411360000,
  "items": [
    { "productId": "04690b5e-b6bf-4d75-9cfd-a72252cfcb98", "quantity": 1 }
  ],
  "shippingAddress": {
    "country": "CO",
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

El `userId` del ejemplo debe reemplazarse por el ID devuelto al crear/buscar al cliente. El producto del seed tiene un precio de COP 3.440.000; con IVA del 19 % y envío de COP 20.000, el total de una unidad es `411360000` centavos. `idempotencyKey` debe ser un UUID nuevo por intento de compra y reutilizarse cuando el UI reintente la misma solicitud. La referencia de Wompi se deriva de esa llave. El esquema persiste el usuario vinculado, la dirección, los artículos con nombre/precio/cantidad y una entrega al aprobarse; no persiste el token de tarjeta ni datos PAN/CVC. Esta integración crea transacciones únicamente con `CARD`; los campos del método de pago y su token no se guardan, solo el tipo y las cuotas.

### Alcance PCI DSS

Esta integración evita que el backend reciba PAN/CVC en claro, pero procesa transitoriamente un JWE que contiene los datos cifrados y por sí sola **no certifica ni garantiza cumplimiento PCI DSS 4.0.1 ni determina el alcance aplicable**. La clasificación SAQ, la seguridad de entrega de scripts, TLS, gestión de vulnerabilidades, controles operativos, monitoreo y validación deben revisarse con el adquirente/QSA y Wompi. Si se busca reducir más el alcance, evalúa un checkout alojado por Wompi. No procesa datos reales de tarjeta en desarrollo.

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

Las pruebas del backend cubren usuarios y productos (servicios, controladores
y repositorios Prisma), además de entregas y el checkout: cálculo de cotización,
stock, reserva e idempotencia, pagos aprobados/rechazados, errores de Wompi,
reconciliación y actualización/liberación de inventario. Jest mide todos los
archivos TypeScript y JavaScript bajo `src/` y exige al menos 80 % en statements,
branches, functions y lines.

Resultado verificado en todo `src/`: **94 pruebas en 21 suites; statements
91,44 %, branches 81,16 %, functions 87,14 % y lines 91,51 %**. Para
reproducirlo desde `backend/`, ejecuta:

```bash
npm run test:cov -- --runInBand
```

El informe detallado se genera en `backend/coverage/`; la ejecución falla si
se incumple cualquiera de los umbrales globales.

## Prisma

```bash
npx prisma generate
npx prisma db push
npm run db:seed
npx prisma studio
```

El script `db:seed` de `backend/package.json` ejecuta `prisma db seed`; en
`prisma.config.ts`, ese comando apunta a `node -r ts-node/register
prisma/seed.ts`. El seed contiene los 100 productos consultados en el catálogo
local, con sus IDs, nombres, descripciones, precios, cantidades y dos URLs de
imagen por producto. `createdAt` y `updatedAt` siguen siendo administrados por
Prisma.

El seed usa `upsert`: volver a ejecutarlo restablece los campos de catálogo y
stock de esos 100 IDs a los valores incluidos en el archivo, pero no elimina
productos ajenos a la lista. Está bloqueado en `NODE_ENV=production`. Configura
primero `backend/.env` a partir de `.env.example`. `npx prisma db push` es el
procedimiento actual para sincronizar el esquema; aún no existe una carpeta
`prisma/migrations`.
