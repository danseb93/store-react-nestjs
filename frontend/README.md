# Store frontend

Interfaz de catálogo construida con React, TypeScript, Vite y Tailwind CSS. La
pantalla de productos consume la API NestJS y ofrece búsqueda por nombre, rango
de precios, ordenamiento, paginación y detalle del producto.

## Desarrollo

```bash
npm install
npm run dev
```

Configura las variables locales en `.env` (puedes partir de `.env.example`):

```env
VITE_API_URL=http://localhost:3000/api/v1
VITE_WOMPI_API_URL=https://sandbox.wompi.co/v1
VITE_WOMPI_PUBLIC_KEY=pub_test_...
```

La llave pública debe coincidir con `WOMPI_PUBLIC_KEY` del backend y la URL debe
corresponder al ambiente de esas llaves. Para producción, usa
`https://production.wompi.co/v1` y llaves `prod`. Vite carga `.env` al iniciar;
reinicia `npm run dev` después de modificarlo. También puedes validar el código
con `npm run lint` y crear la versión de producción con `npm run build`.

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

El catálogo permite agregar productos al carrito y pagar con tarjeta usando Wompi:

1. El checkout recopila primero los datos de entrega (nombre, teléfono con código de país, dirección, ciudad, departamento y código postal; el país es Colombia), después los datos de pago, muestra el resumen y finalmente el estado de la transacción. La dirección se guarda con la transacción; el carrito se conserva en el navegador.
2. El checkout obtiene desde la API los enlaces y tokens vigentes de aceptación, junto con la llave pública (`GET /api/v1/transactions/acceptance`), y presenta ambas aceptaciones por separado.
3. Los datos de tarjeta se cifran en el navegador como JWE (RSA-OAEP-256 y A256GCM) y se envían directamente a Wompi para tokenización. PAN y CVC no se envían a la API de la tienda ni se guardan en almacenamiento local.
4. Antes de pagar, el checkout busca el perfil por email y lo crea o actualiza mediante `/api/v1/users`. Luego la API recibe `userId`, token, cuotas, dirección de entrega, aceptación y productos/cantidades. El backend toma una instantánea del perfil y de la dirección, calcula el total desde la base de datos, firma y crea una transacción `CARD` en Wompi; transforma la dirección camelCase del checkout al objeto `shipping_address` snake_case de Wompi.
5. El frontend muestra `PENDING` y consulta el estado mediante la API propia; no consulta Wompi directamente para verificar el pago.

El cuerpo de la API de la tienda es deliberadamente distinto al de Wompi: `userId` vincula la transacción con el perfil actual; `items` se usa solo en el backend para obtener los precios vigentes y calcular el monto; `acceptedTerms` y `acceptedPersonalData` son confirmaciones locales de las casillas, mientras que los tokens asociados sí se envían a Wompi. El backend convierte el token y las cuotas en `payment_method` y construye el resto de campos requeridos por Wompi. Los datos del usuario y la dirección se copian a la transacción como instantánea, así que las ediciones posteriores del perfil no reescriben compras anteriores. El país enviado en `shipping_address` es `CO`; las indicaciones de entrega, si se ingresan, se convierten en `address_line_2`.

La API documenta contratos y ejemplos en Swagger: `http://localhost:3000/docs` (requiere las credenciales locales configuradas en el backend). Consulta el README del backend para los endpoints, seed de productos de prueba y modelo relacional.

`VITE_WOMPI_PUBLIC_KEY` se usa solo para tokenizar y se comprueba contra la llave pública que entrega la API. Las variables `VITE_*` se incluyen en el bundle público: no configures `WOMPI_PRIVATE_KEY` ni `WOMPI_INTEGRITY_SECRET` en este proyecto; pertenecen exclusivamente al backend. Esta integración no acredita por sí sola el cumplimiento PCI DSS: consulta el README del backend para conocer los límites y requisitos de validación.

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

Resultado verificado: **58 pruebas en 17 suites; statements 93,01 %, branches
91,31 %, functions 92,79 % y lines 95,22 %**. Para reproducirlo, ejecuta
`npm run test:cov -- --runInBand` desde `frontend/`; Jest falla si se incumple
cualquiera de los umbrales.
