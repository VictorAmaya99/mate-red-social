# Mate - Red Social

Aplicación web de red social desarrollada para la asignatura Programación IV de la Universidad Tecnológica Nacional, Facultad Regional Avellaneda (UTN FRA), Tecnicatura Universitaria en Programación. Esta rama corresponde al **Sprint #2** del Trabajo Práctico #2.

Mate es una red social donde los usuarios se registran, ingresan, gestionan su perfil, publican mensajes con imagen opcional y reaccionan con "Me gusta". El frontend está construido con Angular 22 (componentes standalone, Signals y Signal Forms) y el backend con NestJS y MongoDB.

- **Alumno:** Victor Amaya Gomez (GitHub: [VictorAmaya99](https://github.com/VictorAmaya99))
- **URL de la aplicación:** https://mate-red-social.vercel.app
- **URL de la API:** https://mate-api-7qvy.onrender.com
- **Repositorio:** https://github.com/VictorAmaya99/VICTOR-AMAYA-TP2-PROG4-2026-C2

> **Aviso:** la API está en el plan gratuito de Render y se duerme tras 15 minutos sin tráfico. La primera petición después de ese tiempo puede tardar hasta 30 segundos en responder. No es un error: el servidor está despertando.

## Índice

1. [Acceso para la corrección](#acceso-para-la-corrección)
2. [Objetivos](#objetivos)
3. [Funcionalidades del Sprint #2](#funcionalidades-del-sprint-2)
4. [Tecnologías](#tecnologías)
5. [Arquitectura](#arquitectura)
6. [Requisitos](#requisitos)
7. [Configuración](#configuración)
8. [Instalación y ejecución](#instalación-y-ejecución)
9. [Pruebas](#pruebas)
10. [Rutas de la aplicación](#rutas-de-la-aplicación)
11. [API REST](#api-rest)
12. [Modelo de datos](#modelo-de-datos)
13. [Estructura del proyecto](#estructura-del-proyecto)
14. [Notas del Sprint #2](#notas-del-sprint-2)
15. [Autor y contexto académico](#autor-y-contexto-académico)

## Acceso para la corrección

Para probar la aplicación:

1. Entrar a `/registro` y completar el formulario (la imagen de perfil es opcional), o usar uno de los accesos directos de abajo.
2. Entrar a `/login` con el correo o el nombre de usuario y la contraseña.
3. Al ingresar, la aplicación lleva a Publicaciones. Desde ahí se puede:
   - crear una publicación (título, mensaje y URL de imagen opcional);
   - ordenar el listado por fecha o por cantidad de "Me gusta";
   - dar y quitar "Me gusta";
   - eliminar las publicaciones propias (el administrador puede eliminar cualquiera);
   - cargar más publicaciones con el botón "Cargar más".
4. Desde "Mi Perfil" se ven todos los datos del usuario, su foto y sus últimas 3 publicaciones con sus comentarios.

Para crear un usuario administrador, elegir el perfil "administrador" en el formulario de registro.

## Accesos directos para la app

Ingresar en `/login` con email y contraseña:

| Rol | Email | Nombre Usuario | Contraseña |
| --- | --- | --- | --- |
| Administrador | `admin@gmail.com` | `admin200` | `Admin200` |
| Usuario | `mariameche@gmail.com` | `mechita` | `Mechita22` |
| Usuario | `matrix@gmail.com` | `neo2000` | `Matrix99` |
| Usuario | `juan_n@gmail.com` | `incognito20` | `Nadie100` |

## Objetivos

- Mantener la aplicación en dos proyectos separados: frontend en Angular y backend en NestJS.
- Implementar el alta, el listado, la baja lógica y los "Me gusta" de publicaciones contra un servidor propio.
- Listar las publicaciones ordenadas por fecha o por cantidad de "Me gusta", con paginación mediante `offset` y `limit`.
- Permitir un solo "Me gusta" por usuario y publicación, y quitarlo solo si el usuario lo había dado.
- Restringir la eliminación de publicaciones al creador o a un administrador.
- Mostrar cada publicación con un componente propio y reutilizable.
- Devolver códigos de estado HTTP correctos en cada respuesta.
- Mantener el diseño uniforme del Sprint #1.

## Funcionalidades del Sprint #2

Incluye todo lo del Sprint #1 (registro, login, validaciones y Mi Perfil).

**Pantallas (frontend)**

- **Publicaciones:**
  - Formulario para crear una publicación (título, mensaje y URL de imagen opcional), visible solo con sesión iniciada.
  - Listado ordenado por fecha (por defecto) con opción de ordenar por cantidad de "Me gusta".
  - Paginación con cantidad limitada: se cargan de a 10 publicaciones y el botón "Cargar más" trae las siguientes.
  - Cada publicación se muestra con un componente propio (`app-publicacion-card`) que recibe los datos y emite los eventos de "Me gusta" y eliminación.
  - Dar y quitar "Me gusta", con contador visible y texto del botón que cambia según el estado.
  - Eliminar publicaciones: el botón aparece en las propias y, para el administrador, en todas.
- **Mi Perfil:** todos los datos del usuario y su foto (o sus iniciales), más las últimas 3 publicaciones con sus comentarios.

**Backend (módulo Publicaciones)**

- Alta de publicación con título, mensaje y URL de imagen (opcional). En la base se guarda solo la URL.
- Baja lógica: la publicación queda con `activo: false` y fecha de eliminación, sin borrarse de la base. Solo la puede realizar el creador o un administrador.
- Listado de publicaciones activas con parámetros para ordenar por fecha o por "Me gusta", filtrar por usuario y paginar con `offset` y `limit`. La respuesta incluye el `total` para saber si quedan más.
- "Me gusta": un usuario solo puede dar uno por publicación.
- Quitar "Me gusta": solo si el usuario lo había dado.

## Tecnologías

- Angular 22 (standalone, Signals, Signal Forms, lazy loading)
- Angular Router y `HttpClient`
- TypeScript 6.0
- RxJS 7.8 y Vitest 4
- NestJS 12
- MongoDB Atlas con Mongoose 9
- bcrypt (encriptación de contraseñas)
- class-validator (validación de datos del backend)
- helmet (cabeceras de seguridad)
- Cloudinary (almacenamiento de imágenes de perfil)
- Hosting: Vercel (frontend) y Render (backend)

## Arquitectura

```
┌──────────────────────┐        ┌──────────────────────┐        ┌──────────────────┐
│  Angular 22          │ ─────► │  NestJS 12           │ ─────► │  MongoDB Atlas   │
│  Vercel              │ ◄───── │  Render              │ ◄───── │  (Mongoose)      │
└──────────────────────┘        │                      │        └──────────────────┘
                                │                      │ ─────► ┌──────────────────┐
                                │                      │        │  Cloudinary      │
                                └──────────────────────┘        │  (imágenes)      │
                                                                └──────────────────┘
```

Piezas principales:

- **auth:** pantallas de login y registro, servicio de llamadas a la API y validaciones compartidas.
- **core:** servicio de sesión (el usuario logueado se guarda en el navegador), servicio de modales y modelos de usuario y publicación.
- **layout:** estructura común de la aplicación con la barra de navegación.
- **publicaciones:** pantalla de listado y alta, servicio de llamadas a la API (`PublicacionesApi`) y el componente `publicacion-card`.
- **perfil:** pantalla Mi Perfil, que reutiliza `PublicacionesApi` para traer las últimas 3 publicaciones del usuario.
- **shared:** componente de modal reutilizable.
- **Backend:** el módulo Autenticación expone `/auth`, el módulo Usuarios maneja el esquema y el acceso a la base, el módulo Publicaciones expone `/publicaciones` (controlador, servicio y esquema) y el módulo de almacenamiento sube las imágenes a Cloudinary.

## Requisitos

- Node.js compatible con Angular 22 y NestJS 12.
- npm.
- Una base de datos MongoDB (por ejemplo, MongoDB Atlas).
- Una cuenta de Cloudinary.

```bash
node --version
npm --version
```

## Configuración

**Backend** (archivo `backend/.env`, que no se sube al repositorio):

| Variable | Descripción |
| --- | --- |
| `MONGODB_URI` | Cadena de conexión a MongoDB |
| `CLOUDINARY_CLOUD_NAME` | Nombre de la cuenta de Cloudinary |
| `CLOUDINARY_API_KEY` | Clave de la API de Cloudinary |
| `CLOUDINARY_API_SECRET` | Secreto de la API de Cloudinary |
| `CORS_ORIGINS` | Orígenes permitidos, separados por coma (por defecto `http://localhost:4200`) |
| `PORT` | Puerto del servidor (por defecto `3000`) |

**Frontend:** la URL de la API se define en `frontend/src/environments/`. En desarrollo apunta a `http://localhost:3000` y en producción a la API de Render.

## Instalación y ejecución

**Backend**

```bash
cd backend
npm install
npm run start:dev
```

La API queda disponible en `http://localhost:3000`.

**Frontend**

```bash
cd frontend
npm install
npm start
```

Abrir `http://localhost:4200/`.

Compilar la versión de producción:

```bash
npm run build
```

## Pruebas

**Backend** (Jest). Desde `backend/` se ejecuta con `npm test`.

- `publicaciones.service.spec.ts`: alta, listado (orden, filtro por usuario y paginación), búsqueda por id y baja lógica con permisos.
- `publicaciones.likes.spec.ts`: alta y baja de "Me gusta", incluida la unicidad por usuario.
- Son pruebas unitarias con mocks: no necesitan base de datos.
- Configuración ESM de Jest: `@nestjs/testing` es un paquete ESM, por eso el script de test corre con `node --experimental-vm-modules` y `ts-jest` en modo ESM (`jest.config.ts` y `test/jest-e2e.json`). El código del backend se sigue compilando a CommonJS, sin cambios en el build ni en el deploy.

**Frontend** (Vitest). Desde `frontend/` se ejecuta con `npm test -- --watch=false`. Verifica que la aplicación se crea y que el componente raíz renderiza el `router-outlet` y el modal global.

## Rutas de la aplicación

| Ruta | Vista | Acceso |
| --- | --- | --- |
| `/login` | Inicio de sesión | Libre |
| `/registro` | Registro de usuario | Libre |
| `/publicaciones` | Listado, alta, "Me gusta" y eliminación de publicaciones | Libre (para publicar, dar "Me gusta" o eliminar hay que haber iniciado sesión) |
| `/perfil` | Mi Perfil con las últimas 3 publicaciones | Libre |

La ruta raíz lleva a Publicaciones si hay una sesión iniciada y a Login si no. Las rutas desconocidas redirigen a Login.

## API REST

Los endpoints de autenticación son los del Sprint #1 (`POST /auth/register` y `POST /auth/login`). Se agregan los de publicaciones:

| Método | Ruta | Descripción | Respuestas |
| --- | --- | --- | --- |
| `POST` | `/publicaciones` | Crea una publicación (`titulo`, `mensaje`, `imagen` opcional y `usuarioId`) | `201` creada, `400` datos inválidos |
| `GET` | `/publicaciones` | Lista las publicaciones activas. Parámetros: `orden` (`fecha` por defecto o `likes`), `usuarioId` (filtra por usuario), `limit` (por defecto 10) y `offset` (por defecto 0) | `200` con `items`, `total`, `limit` y `offset`; `400` si `limit` u `offset` no son válidos |
| `GET` | `/publicaciones/:id` | Devuelve una publicación activa | `200`, `400` ID inválido, `404` no existe |
| `DELETE` | `/publicaciones/:id` | Baja lógica. Body: `usuarioId` del solicitante. Solo el creador o un administrador | `200`, `400` falta el usuario, `403` sin permiso, `404` no existe |
| `POST` | `/publicaciones/:id/like` | Da "Me gusta". Body: `userId`. Un solo "Me gusta" por usuario | `201`, `400` falta el usuario, `404` no existe, `409` ya lo había dado |
| `DELETE` | `/publicaciones/:id/like` | Quita el "Me gusta". Body: `userId`. Solo si lo había dado | `200`, `400` falta el usuario, `404` no existe la publicación o no había dado "Me gusta" |

Ejemplos:

```
GET /publicaciones?orden=likes&limit=10&offset=0
GET /publicaciones?usuarioId=<id>&limit=3&offset=0
```

## Modelo de datos

Colección `usuarios` en MongoDB (sin cambios respecto del Sprint #1):

| Campo | Tipo | Detalle |
| --- | --- | --- |
| `nombre`, `apellido` | texto | Obligatorios |
| `correo` | texto | Obligatorio, único, en minúsculas |
| `nombreUsuario` | texto | Obligatorio, único |
| `password` | texto | Hash de bcrypt, nunca en texto plano |
| `fechaNacimiento` | fecha | Obligatoria |
| `descripcion` | texto | Obligatoria |
| `imagenPerfil` | texto | URL de Cloudinary, o vacío si no se cargó imagen |
| `perfil` | `usuario` o `administrador` | Por defecto `usuario` |
| `habilitado` | booleano | Por defecto `true` |

Colección `publicaciones` en MongoDB (nueva en este sprint):

| Campo | Tipo | Detalle |
| --- | --- | --- |
| `titulo` | texto | Obligatorio |
| `mensaje` | texto | Obligatorio |
| `imagen` | texto | URL de la imagen, o `null` si no tiene |
| `usuarioId` | texto | Identificador del usuario creador |
| `activo` | booleano | Por defecto `true`; pasa a `false` con la baja lógica |
| `eliminadoAt` | fecha | Fecha de la baja lógica, o `null` |
| `likes` | lista | Objetos `{ userId, createdAt }`, uno por usuario que dio "Me gusta" |
| `comentarios` | lista | Objetos `{ autor, mensaje, createdAt }`. Solo lectura en este sprint; por defecto vacía |
| `createdAt`, `updatedAt` | fecha | Generadas automáticamente |

Las imágenes no se guardan en la base: solo su URL.

## Estructura del proyecto

```
backend/src/
├── autenticacion/
│   ├── dto/
│   │   ├── login.dto.ts
│   │   └── register.dto.ts
│   ├── autenticacion.controller.ts
│   ├── autenticacion.module.ts
│   └── autenticacion.service.ts
├── publicaciones/
│   ├── dto/
│   │   ├── crear-publicacion.dto.ts
│   │   ├── eliminar-publicacion.dto.ts
│   │   ├── like.dto.ts
│   │   └── listar-publicaciones.dto.ts
│   ├── publicacion.schema.ts
│   ├── publicaciones.controller.ts
│   ├── publicaciones.module.ts
│   ├── publicaciones.service.ts
│   ├── publicaciones.service.spec.ts
│   └── publicaciones.likes.spec.ts
├── storage/
│   ├── storage.module.ts
│   └── storage.service.ts
├── usuarios/
│   ├── usuario.schema.ts
│   ├── usuarios.module.ts
│   └── usuarios.service.ts
├── app.controller.spec.ts
├── app.controller.ts
├── app.service.ts
├── app.module.ts
└── main.ts


frontend/src/app/
├── auth/
│   ├── login/
│   │   ├── login.css
│   │   ├── login.html
│   │   └── login.ts
│   ├── registro/
│   │   ├── registro.css
│   │   ├── registro.html
│   │   └── registro.ts
│   ├── auth-api.ts
│   └── validaciones.ts
├── core/
│   ├── modal-service.ts
│   ├── publicacion.ts
│   ├── sesion-service.ts
│   └── usuario.ts
├── layout/
│   ├── layout.css
│   ├── layout.html
│   └── layout.ts
├── perfil/
│   ├── mi-perfil.css
│   ├── mi-perfil.html
│   └── mi-perfil.ts
├── publicaciones/
│   ├── publicacion-card/
│   │   ├── publicacion-card.css
│   │   ├── publicacion-card.html
│   │   └── publicacion-card.ts
│   ├── publicaciones-api.ts
│   ├── publicaciones.css
│   ├── publicaciones.html
│   └── publicaciones.ts
├── shared/
│   └── modal/
│   │   ├── modal.css
│   │   ├── modal.html
│   │   └── modal.ts
├── app.config.ts
├── app.css
├── app.html
├── app.routes.ts
├── app.spec.ts
└── app.ts

```

(Cada componente tiene además sus archivos `.html` y `.css`.)

## Notas del Sprint #2

- Los comentarios que se muestran en las últimas 3 publicaciones de Mi Perfil se leen del campo `comentarios` de cada publicación (embebido y de solo lectura). Son datos de ejemplo cargados en la base: el frontend ya no tiene textos fijos. Escribir, editar y paginar comentarios se implementa en el Sprint #3.
- El permiso del administrador para eliminar cualquier publicación también está acordado con el docente.
- En este sprint el usuario que realiza cada acción (publicar, dar o quitar "Me gusta", eliminar) se identifica con los datos de la sesión del frontend, que se envían a la API. Esa identificación está centralizada en `SesionService.usuarioId`. La autenticación con token se incorpora en el Sprint #3 y reemplazará este mecanismo.
- La imagen de una publicación se carga como URL; en la base se guarda solo esa URL, sin el archivo.
- La paginación se resuelve con `offset` y `limit` en la API y con el botón "Cargar más" en el frontend.

## Autor y contexto académico

Trabajo práctico N.º 2 de Programación IV, UTN Facultad Regional Avellaneda, Tecnicatura Universitaria en Programación.

## Licencia

Este proyecto fue desarrollado con fines académicos.