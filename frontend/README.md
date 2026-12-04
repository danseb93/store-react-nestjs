# Store frontend

Interfaz de catálogo y checkout construida con React, TypeScript, Vite y
Tailwind CSS. Consume la API NestJS para consultar productos y completar el
proceso de compra.

Esta página cubre el inicio rápido del frontend. La referencia completa sobre
estructura, catálogo, checkout, tokenización y pruebas está en
[docs/frontend.md](../docs/frontend.md).

## Inicio local

Requiere Node.js y npm. Desde `frontend/`, crea el archivo de entorno e instala
las dependencias:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

El valor inicial de `VITE_API_URL` es
`http://localhost:3000/api/v1`. Asegúrate de que el backend esté ejecutándose.
Vite carga `.env` al iniciar; reinicia el servidor si cambias la configuración.

## Validación

```powershell
npm run lint
npm run build
npm test -- --runInBand
npm run test:cov -- --runInBand
```

## Más información

- [Referencia completa del frontend](../docs/frontend.md)
- [Catálogo, estructura y comportamiento de UI](../docs/frontend.md#estructura)
- [Pago con tarjeta y tokenización](../docs/frontend.md#pago-con-tarjeta)
- [Guía principal y Docker Compose](../README.md)
