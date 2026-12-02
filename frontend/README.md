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

1. El checkout recopila primero los datos de entrega, después los datos de pago, muestra el resumen y finalmente el estado de la transacción. La dirección se guarda con la transacción; el carrito se conserva en el navegador.
2. El checkout obtiene desde la API los enlaces y tokens vigentes de aceptación, junto con la llave pública (`GET /api/v1/transactions/acceptance`), y presenta ambas aceptaciones por separado.
3. Los datos de tarjeta se cifran en el navegador como JWE (RSA-OAEP-256 y A256GCM) y se envían directamente a Wompi para tokenización. PAN y CVC no se envían a la API de la tienda ni se guardan en almacenamiento local.
4. La API recibe únicamente el token, cuotas, email, dirección de entrega, aceptación y productos/cantidades. El backend calcula el total desde la base de datos, firma y crea la transacción.
5. El frontend muestra `PENDING` y consulta el estado mediante la API propia; no consulta Wompi directamente para verificar el pago.

`VITE_WOMPI_PUBLIC_KEY` se usa solo para tokenizar y se comprueba contra la llave pública que entrega la API. Las variables `VITE_*` se incluyen en el bundle público: no configures `WOMPI_PRIVATE_KEY` ni `WOMPI_INTEGRITY_SECRET` en este proyecto; pertenecen exclusivamente al backend. Esta integración no acredita por sí sola el cumplimiento PCI DSS: consulta el README del backend para conocer los límites y requisitos de validación.
