# Store React + NestJS

Aplicación de tienda en línea construida como un monorepo con una interfaz en
React, una API en NestJS y PostgreSQL. El catálogo permite explorar y filtrar
productos; el checkout calcula precios en el servidor, reserva inventario y
procesa pagos con tarjeta mediante Wompi.

> Esta es la guía general del repositorio y de su ejecución con Docker Compose.
> Para el detalle técnico de cada aplicación, consulta el
> [README del backend](./backend/README.md) y el
> [README del frontend](./frontend/README.md), o explora el
> [índice de documentación](./docs/README.md).

## Contenido

- [Arquitectura](#arquitectura)
- [Requisitos](#requisitos)
- [Iniciar todo el proyecto con Docker](#iniciar-todo-el-proyecto-con-docker)
- [URLs locales](#urls-locales)
- [Comandos útiles](#comandos-útiles)
- [Flujo general de compra](#flujo-general-de-compra)
- [Seguridad y alcance](#seguridad-y-alcance)
- [Desarrollo sin Docker](#desarrollo-sin-docker)
- [Documentación por aplicación](#documentación-por-aplicación)

## Arquitectura

| Servicio | Tecnología | Responsabilidad | Puerto local |
|---|---|---|---:|
| `frontend` | React, TypeScript, Vite y Tailwind CSS | Catálogo, carrito y experiencia de checkout. | `5173` |
| `backend` | NestJS, TypeScript y Prisma | API, reglas de negocio, inventario, checkout e integración con Wompi. | `3000` |
| `db` | PostgreSQL 16 | Persistencia de productos, clientes, transacciones y entregas. | `5432` |

Docker Compose levanta los tres servicios y conserva los datos de PostgreSQL
en el volumen `postgres_data`. El frontend y el backend montan el código local
en sus contenedores para facilitar el desarrollo; esta configuración no es un
despliegue de producción.

## Requisitos

- Docker Desktop con Docker Compose v2.
- Git para clonar el repositorio.
- Credenciales de Wompi del ambiente de pruebas para completar pagos. El
  catálogo y la API pueden iniciarse sin credenciales válidas, pero las
  operaciones de pago necesitan una configuración válida.

## Iniciar todo el proyecto con Docker

Ejecuta estos pasos desde la raíz del repositorio.

### 1. Crear los archivos de entorno

En PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Compose requiere ambos archivos porque los servicios los cargan al iniciar.
Los `.env` locales no deben subirse al repositorio.

### 2. Configurar la conexión y el frontend

En `backend/.env`, cambia `DATABASE_URL` para que el backend encuentre
PostgreSQL dentro de la red de Compose. El nombre del servicio `db` reemplaza
`localhost`:

```env
DATABASE_URL=postgresql://store_user:store_password@db:5432/store_db?schema=public
```

Configura también las credenciales de prueba de Wompi en ese archivo
(`WOMPI_PUBLIC_KEY`, `WOMPI_PRIVATE_KEY` y `WOMPI_INTEGRITY_SECRET`). No uses
credenciales reales ni compartas esos secretos.

En `frontend/.env`, el valor inicial ya apunta al backend publicado en el host:

```env
VITE_API_URL=http://localhost:3000/api/v1
```

El navegador usa `localhost` para llegar a la API; no cambies ese valor por
`backend`, ya que las solicitudes se hacen desde el navegador del usuario.

### 3. Construir e iniciar los servicios

```powershell
docker compose up --build -d
```

La base de datos tiene un health check y el backend espera a que esté lista. En
`NODE_ENV=development`, el backend sincroniza el esquema con `prisma db push` y
carga automáticamente el seed de 100 productos antes de iniciar NestJS. No
necesitas ejecutar esos comandos manualmente. El seed restablece los campos y
el stock de esos productos cada vez que el contenedor backend arranca; no se
ejecuta en producción. Consulta la [guía del seed](./docs/backend.md#prisma)
para más detalles.

## URLs locales

| Recurso | URL |
|---|---|
| Tienda | [http://localhost:5173](http://localhost:5173) |
| API | [http://localhost:3000/api/v1](http://localhost:3000/api/v1) |
| Swagger | [http://localhost:3000/docs](http://localhost:3000/docs) |
| OpenAPI JSON | [http://localhost:3000/docs-json](http://localhost:3000/docs-json) |

Swagger requiere los valores `SWAGGER_USER` y `SWAGGER_PASSWORD` de
`backend/.env`. Al copiar `backend/.env.example`, el usuario y la contraseña
predeterminados son `admin` y `Test1234@`, respectivamente. Son valores de
desarrollo; cámbialos antes de exponer el servicio.

## Comandos útiles

```powershell
# Ver estado y logs de todos los servicios
docker compose ps
docker compose logs -f

# Ver logs de un servicio específico
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db

# Detener los servicios; conserva el volumen de la base de datos
docker compose down

# Detenerlos y eliminar también los datos persistidos de PostgreSQL
docker compose down -v
```

`docker compose down -v` elimina permanentemente los datos locales de la base
de datos. Los puertos publicados se pueden personalizar desde un archivo `.env`
en la raíz (`FRONTEND_PORT`, `BACKEND_PORT` y `POSTGRES_PORT`). Si cambias los
valores predeterminados de usuario, contraseña o base de datos de PostgreSQL,
mantén `POSTGRES_USER`, `POSTGRES_PASSWORD` y `POSTGRES_DB` alineados con
`DATABASE_URL` en `backend/.env`.

## Flujo general de compra

1. El frontend consulta el catálogo y presenta búsqueda, filtros, ordenamiento,
   paginación y detalle de productos.
2. El backend cotiza los artículos con precios confiables de la base de datos,
   calcula IVA y envío, y valida/reserva el inventario.
3. La tarjeta se cifra en el navegador; el backend reenvía el JWE cifrado a
   Wompi para obtener un token de tarjeta.
4. El backend crea la transacción con Wompi y reconcilia su estado. Una
   transacción inicialmente `PENDING` todavía no significa que el pago haya
   sido aprobado.
5. La entrega se genera tras la aprobación; los intentos terminales no
   aprobados liberan la reserva de inventario.

Para el contrato de endpoints, el modelo de datos y el flujo de pago detallado,
consulta el [README del backend](./backend/README.md) y el
[README del frontend](./frontend/README.md).

## Seguridad y alcance

- Las llaves privadas y secretos de Wompi son exclusivos del backend. Nunca
  coloques credenciales en variables `VITE_*`: se incluyen en el bundle público.
- PAN/CVC en texto claro no deben enviarse al backend, persistirse ni aparecer
  en logs. La API recibe transitoriamente el JWE cifrado y lo reenvía a Wompi.
- La API REST no aplica autenticación/autorización; la autenticación básica de
  Swagger solo protege `/docs` y `/docs-json`. No expongas este entorno de
  desarrollo a Internet ni lo uses con datos reales.
- El cifrado JWE descrito no certifica ni garantiza cumplimiento PCI DSS ni
  determina por sí solo el alcance aplicable. Revisa el diseño con Wompi y el
  adquirente antes de cualquier uso real.
- Los valores predeterminados de Docker y las credenciales de Swagger son solo
  para desarrollo.

## Desarrollo sin Docker

Puedes usar Docker solamente para PostgreSQL y ejecutar las aplicaciones en
el host. Desde la raíz:

```powershell
docker compose up -d db
```

En este caso, configura `backend/.env` con `DATABASE_URL` apuntando a
`localhost:5432`, luego sigue las instrucciones de ejecución local del
[README del backend](./backend/README.md) y el
[README del frontend](./frontend/README.md).

## Documentación por aplicación

- [Backend: API, endpoints, modelo de datos, variables de entorno, Prisma,
  checkout, Wompi y pruebas](./backend/README.md).
- [Frontend: catálogo, estructura, configuración, checkout, tokenización y
  pruebas](./frontend/README.md).
