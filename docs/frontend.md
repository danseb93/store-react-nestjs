# Store frontend — referencia técnica

Interfaz de catálogo construida con React, TypeScript, Vite y Tailwind CSS. La
pantalla de productos consume la API NestJS y ofrece búsqueda por nombre, rango
de precios, ordenamiento, paginación y detalle del producto.

> Para iniciar rápido el frontend, usa el [README del frontend](../frontend/README.md).
> Esta página conserva su referencia técnica completa.

Para levantar frontend, backend y PostgreSQL juntos con Docker Compose, empieza
por la [guía general del proyecto](../README.md). Este documento se enfoca en el
desarrollo, la estructura y el comportamiento del frontend.

## Contenido

- [Desarrollo y configuración](#desarrollo)
- [Docker](#docker)
- [Estructura](#estructura)
- [Pago con tarjeta y tokenización](#pago-con-tarjeta)
- [Pruebas y cobertura](#pruebas-y-cobertura)

## Desarrollo

```bash
npm install
npm run dev
```

Configura las variables locales en `.env` (puedes partir de `.env.example`):

```env
VITE_API_URL=http://localhost:3000/api/v1
```

El backend configura las credenciales y el ambiente de Wompi. Vite carga
`.env` al iniciar; reinicia `npm run dev` después de modificarlo. También
puedes validar el código con `npm run lint` y crear la versión de producción
con `npm run build`.

## Docker

El Dockerfile acepta `NODE_ENV=development` (servidor Vite con recarga) o
`NODE_ENV=production` (construye y sirve el build con `vite preview`). Si recibe
otro valor, el contenedor termina con un error. `vite preview` sirve para
previsualizar el build; para una publicación de producción de alto tráfico,
considera servir los archivos estáticos con un servidor como Nginx.

## Estructura

```text
src/
├── App.css                         # Tokens de color y estilos globales
├── App.tsx
├── features/
│   ├── checkout/                   # Carrito, aceptación y pago seguro con Wompi
│   │   ├── components/
│   │   ├── interfaces/
│   │   ├── services/
│   │   └── types/
│   └── products/
│       ├── components/
│       ├── config/
│       ├── hooks/
│       ├── interfaces/
│       ├── screens/
│       ├── services/
│       ├── types/
│       └── utils/
├── shared/
│   ├── api/                        # Cliente y envoltorios compartidos
│   └── components/                 # Elementos de interfaz reutilizables
└── main.tsx
```

Los contratos del frontend son tipos propios y reflejan los DTO de la API; no
se importan clases del backend. Los colores de Tailwind se definen como tokens
en `App.css`.

Los productos incluyen un arreglo `images` con hasta dos URLs públicas. El
catálogo muestra la primera imagen en la tarjeta y el detalle presenta una
imagen a la vez en una secuencia automática; al seleccionarla, puede ampliarse.
Si el arreglo está vacío, se conserva la ilustración de reemplazo.

## Pago con tarjeta

**Tokenizar una tarjeta no es cobrarla.** La tokenización cambia los datos de tarjeta por un identificador `tok_...`; después, el backend usa ese token al crear una transacción, que es el paso que solicita el pago a Wompi.

### Flujo completo

1. Al abrir el checkout, el UI solicita `GET /api/v1/transactions/acceptance`. La respuesta incluye los enlaces para leer los documentos de Wompi y los tokens que luego acreditan la aceptación. El UI muestra los dos documentos y pide aceptarlos por separado.
2. El cliente completa los pasos de identificación y entrega, y luego los datos de tarjeta. Al continuar, el backend calcula la cotización (`POST /api/v1/transactions/quote`) y el UI muestra el resumen.
3. Al confirmar, el UI obtiene la **llave pública de cifrado para tokenización** desde `GET /api/v1/transactions/tokenization-key`. El navegador cifra PAN/CVC en un JWE con RSA-OAEP-256 y A256GCM.
4. El navegador envía ese JWE —no PAN/CVC en texto claro— a `POST /api/v1/transactions/tokenize-card`. El backend lo reenvía a Wompi (`POST /tokens/cards`) sin descifrarlo, guardarlo ni registrarlo. Wompi responde con el token `tok_...`.
5. El UI guarda/actualiza el perfil del cliente y envía el token, cuotas, dirección, consentimientos y productos a `POST /api/v1/transactions`.
6. El backend calcula el total con precios de la base de datos, firma la solicitud y crea en Wompi una transacción `CARD` que usa el token. Wompi responde inicialmente `PENDING`; eso significa “en proceso”, no “aprobada”.
7. El UI consulta el estado en la API de la tienda. El backend reconcilia el estado con Wompi; no se consulta Wompi directamente desde el navegador.

```mermaid
flowchart LR
    Card["Tarjeta en el UI<br/>(PAN y CVC)"] -->|"Cifrar con JWE"| JWE["JWE cifrado"]
    JWE -->|"POST /transactions/tokenize-card"| API["API de la tienda"]
    API -->|"POST /tokens/cards"| Wompi["Wompi"]
    Wompi -->|"tok_..."| Token["Token de tarjeta"]
    Token -->|"POST /transactions<br/>payment_method.token"| API
    API -->|"Crear pago"| Charge["Wompi procesa la transacción"]
    Charge -->|"id y estado inicial PENDING"| Status["Consultar estado en la API"]
```

### Qué significa cada llave y token

| Valor | Para qué sirve | Quién lo usa |
|---|---|---|
| `acceptanceUrl` y `personalDataAuthUrl` | Enlaces a los términos de Wompi y a la autorización de tratamiento de datos personales. El cliente puede abrirlos y leerlos antes de marcar las casillas. | UI. |
| `acceptanceToken` y `personalDataAuthToken` | Acreditan ante Wompi la aceptación de esos dos documentos. El backend los envía al crear la transacción como `acceptance_token` y `accept_personal_auth`. **No son el token de tarjeta**. | UI los obtiene; backend los envía junto con el cobro. |
| Llave PEM de tokenización (`-----BEGIN PUBLIC KEY-----`) | La devuelve Wompi mediante `/tokens/keys/tokenization`. El UI la usa para crear el JWE que protege la tarjeta. Es distinta de la llave pública de identificación del comercio, que permanece solo en el backend. | UI cifra; solo Wompi tiene la llave privada correspondiente para descifrar. |
| JWE | Contenedor cifrado que el UI crea con los datos de tarjeta. **No es un token de pago**. | El backend lo reenvía sin abrirlo; Wompi lo procesa. |
| Token `tok_...` | Identifica la tarjeta tokenizada. Wompi lo devuelve después de recibir `POST /tokens/cards`; todavía no significa que se haya cobrado. | El UI lo envía a la API; el backend lo usa al crear la transacción. |
| `WOMPI_PRIVATE_KEY` (`prv_test_...`) | Autoriza al backend a crear y consultar transacciones. No se envía al navegador. | Solo backend. |
| `WOMPI_INTEGRITY_SECRET` | Se usa en el backend para firmar los datos de la transacción y detectar alteraciones. No se envía al navegador. | Solo backend. |

```mermaid
flowchart TD
    MerchantKey["Llave de identificación del comercio<br/>solo backend"] -->|"Authorization: Bearer"| TokenAPI["API de tokenización de Wompi"]
    TokenAPI -->|"Devuelve una llave PEM distinta"| PemKey["Llave pública de cifrado"]
    PemKey -->|"RSA-OAEP-256 + A256GCM"| Browser["El navegador cifra PAN/CVC"]
    Browser --> JWE["JWE: tarjeta cifrada"]
    JWE --> StoreAPI["Backend de la tienda<br/>solo reenvía el JWE"]
    StoreAPI --> TokenAPI
    TokenAPI -->|"Wompi descifra y tokeniza"| WompiToken["tok_..."]
    MerchantPrivate["WOMPI_PRIVATE_KEY<br/>solo backend"] -->|"Autoriza crear transacción"| StoreAPI
    Integrity["WOMPI_INTEGRITY_SECRET<br/>solo backend"] -->|"Firma transacción"| StoreAPI
```

En resumen: **llave PEM → cifra la tarjeta; JWE → transporta la tarjeta cifrada; `tok_...` → referencia tokenizada; transacción → intento real de cobro**.

El cuerpo de la API de la tienda es propio: `userId` vincula el perfil, `items` permite calcular el monto con precios confiables y `acceptedTerms`/`acceptedPersonalData` confirman las casillas. Los tokens de aceptación sí se envían a Wompi. La dirección se convierte a `shipping_address` (snake_case), el país se fija en `CO` y las indicaciones opcionales pasan a `address_line_2`. Los datos del perfil y la dirección se guardan como instantánea de la transacción.

La API documenta contratos y ejemplos en Swagger: `http://localhost:3000/docs` (requiere las credenciales locales configuradas en el backend). Consulta la [referencia del backend](./backend.md) para los endpoints, seed de productos de prueba y modelo relacional.

El frontend no necesita credenciales de Wompi: el backend conserva las llaves y secretos para comunicarse con el proveedor. Las variables `VITE_*` se incluyen en el bundle público. El envío del JWE a la API no certifica ni determina el alcance PCI DSS: consulta el README del backend y valida el diseño con Wompi/adquirente.

El carrito, la recuperación de una transacción y el borrador de checkout se
conservan en Redux y `localStorage` para que los datos de identificación y
entrega no se pierdan al cerrar el checkout. El borrador no incluye los datos
del formulario de tarjeta (nombre, número, vencimiento ni CVC); solo permanecen
en memoria durante el flujo de pago.

## Pruebas y cobertura

Jest ejecuta pruebas de comportamiento en jsdom. La cobertura incluye todo el
código TypeScript de `src/` (pantallas, hooks, servicios, componentes y estado).
Para ejecutar la suite y generar el informe HTML y `coverage/lcov.info`:

```bash
npm test -- --runInBand
npm run test:cov -- --runInBand
```

Jest exige al menos 80 % global en statements, branches, functions y lines.
El umbral se calcula sobre la aplicación completa, no sobre un subconjunto.

Resultado verificado: **63 pruebas en 17 suites; statements 92,43 %, branches
92,05 %, functions 92,91 % y lines 94,61 %**. Para reproducirlo, ejecuta
`npm run test:cov -- --runInBand` desde `frontend/`; Jest falla si se incumple
cualquiera de los umbrales.
