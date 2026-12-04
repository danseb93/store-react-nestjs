# Documentación

Usa esta página para encontrar la guía adecuada. Los README de raíz, backend y
frontend son puntos de entrada rápidos; aquí se conserva la referencia técnica
completa de cada aplicación.

## Guías principales

- [Proyecto y Docker Compose](../README.md): arquitectura, configuración de
  entorno, arranque de los tres servicios y comandos habituales.
- [Backend](./backend.md): configuración, endpoints, modelo de datos, flujo de
  compra, integración con Wompi, seguridad y pruebas.
- [Frontend](./frontend.md): configuración, catálogo, estructura de UI,
  checkout, tokenización y pruebas.

## Referencias por tema

- [API, contratos y persistencia](./backend.md#endpoints)
- [Modelo relacional](./backend.md#modelo-de-datos)
- [Pago con tarjeta desde la API](./backend.md#flujo-de-pago-con-tarjeta)
- [Pago con tarjeta desde el navegador](./frontend.md#pago-con-tarjeta)
- [Seed reproducible del catálogo](./backend.md#prisma)
- [Pruebas del backend](./backend.md#comandos)
- [Pruebas del frontend](./frontend.md#pruebas-y-cobertura)

## Credenciales locales de Swagger

La autenticación básica de Swagger toma sus valores de `backend/.env`. Al
copiar `backend/.env.example`, las credenciales predeterminadas son:

| Usuario | Contraseña |
|---|---|
| `admin` | `Test1234@` |

Estas credenciales son únicamente para desarrollo. Cámbialas antes de exponer
el servicio y ten presente que esta autenticación protege Swagger, no las rutas
REST de la API. Consulta [seguridad en el backend](./backend.md#flujo-y-contrato-de-clientes).
