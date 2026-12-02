# Store frontend

Interfaz de catálogo construida con React, TypeScript, Vite y Tailwind CSS. La
pantalla de productos consume la API NestJS y ofrece búsqueda por nombre, rango
de precios, ordenamiento, paginación y detalle del producto.

## Desarrollo

```bash
npm install
npm run dev
```

La API debe estar disponible en `http://localhost:3000/api/v1`. Para apuntar a
otra instancia, define `VITE_API_URL` (por ejemplo,
`VITE_API_URL=http://localhost:3000/api/v1`). También puedes validar el código
con `npm run lint` y crear la versión de producción con `npm run build`.

## Estructura

```text
src/
├── App.css                         # Tokens de color y estilos globales
├── App.tsx
├── features/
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
