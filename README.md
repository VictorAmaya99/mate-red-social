# Mate - Red Social

Aplicación web de red social desarrollada para la asignatura Programación IV de la Universidad Tecnológica Nacional, Facultad Regional Avellaneda (UTN FRA), Tecnicatura Universitaria en Programación. Esta rama corresponde al **Sprint #4** del Trabajo Práctico #2 (incluye el contenido acumulativo de los Sprints #1, #2 y #3).

Mate es una red social donde los usuarios se registran, ingresan, gestionan su perfil, publican mensajes con imagen opcional, reaccionan con "Me gusta" y comentan publicaciones. Los administradores pueden dar de baja publicaciones, gestionar usuarios y ver estadísticas. El frontend está construido con Angular 22 (componentes standalone, Signals y Signal Forms) y el backend con NestJS y MongoDB.

- **Alumno:** Victor Amaya Gomez (GitHub: [VictorAmaya99](https://github.com/VictorAmaya99))
- **URL de la aplicación:** https://mate-red-social.vercel.app
- **URL de la API:** https://mate-api-7qvy.onrender.com
- **Repositorio:** https://github.com/VictorAmaya99/VICTOR-AMAYA-TP2-PROG4-2026-C2

> **Aviso:** la API está en el plan gratuito de Render y se duerme tras 15 minutos sin tráfico. La primera petición después de ese tiempo puede tardar hasta 30 segundos en responder. No es un error: el servidor está despertando.

## Índice

1. [Acceso para la corrección](#acceso-para-la-corrección)
2. [Accesos directos para la app](#accesos-directos-para-la-app)
3. [Descripción de cada sprint](#descripción-de-cada-sprint)
4. [Funcionalidades del Sprint #4](#funcionalidades-del-sprint-4)
5. [Funcionalidades del Sprint #3](#funcionalidades-del-sprint-3)
6. [Tecnologías](#tecnologías)
7. [Arquitectura](#arquitectura)
8. [Requisitos](#requisitos)
9. [Configuración](#configuración)
10. [Instalación y ejecución](#instalación-y-ejecución)
11. [Rutas de la aplicación](#rutas-de-la-aplicación)
12. [API REST](#api-rest)
13. [Modelo de datos](#modelo-de-datos)
14. [Estructura del proyecto](#estructura-del-proyecto)
15. [Notas del Sprint #4](#notas-del-sprint-4)
16. [Notas del Sprint #3](#notas-del-sprint-3)
17. [Autor y contexto académico](#autor-y-contexto-académico)

## Acceso para la corrección

Para probar la aplicación:

1. Entrar a `/registro` y completar el formulario (la imagen de perfil es opcional), o usar uno de los accesos directos de abajo.
2. Entrar a `/login` con el correo o el nombre de usuario y la contraseña. Al ingresar se guarda el token y la aplicación lleva a Publicaciones.
3. En Publicaciones se puede:
   - crear una publicación (título, mensaje y URL de imagen opcional);
   - ordenar el listado por fecha o por cantidad de "Me gusta";
   - dar y quitar "Me gusta";
   - eliminar las publicaciones propias;
   - cargar más publicaciones con el botón "Cargar más".
4. Al tocar el título de una publicación (o "Ver comentarios") se abre el **detalle**, donde se puede:
   - leer la publicación y sus comentarios (los más recientes primero);
   - escribir un comentario;
   - cargar más comentarios con el botón "Cargar más";
   - editar los comentarios propios (quedan marcados como "editado").
5. Desde "Mi Perfil" se ven todos los datos del usuario, su foto y sus últimas 3 publicaciones con sus comentarios.
6. La sesión dura 15 minutos. Cuando faltan 5 minutos para que venza, aparece un modal que permite extenderla.
7. **Administrador** (por ejemplo `admin200`): además de lo anterior, ve en el menú los enlaces **Usuarios** y **Estadísticas**, y en Publicaciones aparece el botón "Dar de baja" en las publicaciones ajenas.
   - **Usuarios** (`/dashboard/usuarios`): listado, alta de usuarios con perfil "usuario" o "administrador", y deshabilitar o rehabilitar cuentas.
   - **Estadísticas** (`/dashboard/estadisticas`): se elige un lapso de fechas y se muestran tres gráficos.
8. Un usuario deshabilitado no puede ingresar: al intentar el login se le avisa con un modal.

Para crear un usuario administrador, elegir el perfil "administrador" en el formulario de registro o darlo de alta desde Dashboard / Usuarios.

## Accesos directos para la app

Ingresar en `/login` con email y contraseña:

| Rol | Email | Nombre Usuario | Contraseña |
| --- | --- | --- | --- |
| Administrador | `admin@gmail.com` | `admin200` | `Admin200` |
| Usuario | `mariameche@gmail.com` | `mechita` | `Mechita22` |
| Usuario | `matrix@gmail.com` | `neo2000` | `Matrix99` |
| Usuario | `juan_n@gmail.com` | `incognito20` | `Nadie100` |

## Descripción de cada sprint

**Sprint #1 — Base del proyecto, registro y login**

- Proyecto Angular con las pantallas Registro, Login, Publicaciones y Mi Perfil, navegación entre ellas, favicon propio y deploy en hosting.
- Formularios con validaciones: contraseña de mínimo 8 caracteres, una mayúscula y un número; login por correo o nombre de usuario.
- Proyecto NestJS con los módulos Publicaciones, Autenticación y Usuarios.
- Registro (`POST`) con contraseña encriptada e imagen de perfil guardada en Cloudinary (URL en la base). Login (`POST`) que devuelve los datos del usuario.

**Sprint #2 — Publicaciones y "Me gusta"**

- Listado de publicaciones ordenado por fecha (por defecto) o por cantidad de "Me gusta", con paginación, un componente por publicación, dar y quitar "Me gusta" y eliminar las propias.
- Mi Perfil con todos los datos del usuario y sus últimas 3 publicaciones con sus comentarios.
- Backend: alta, baja lógica, listado con `offset`/`limit` y filtro por usuario, y "Me gusta" (uno solo por usuario) en el módulo Publicaciones.

**Sprint #3 — Comentarios, JWT y manejo de sesión**

- Detalle de publicación con comentarios: alta, edición de los propios y paginación con "Cargar más".
- Token JWT guardado en el navegador, pantalla de carga con spinner al iniciar, validación del token contra el servidor y contador de sesión con modal para extenderla.
- Backend: controller de comentarios, JWT con vencimiento de 15 minutos y rutas `autorizar` y `refrescar`.

**Sprint #4 — Administración, estadísticas y PWA**

- Baja lógica de publicaciones por el administrador: la publicación y sus comentarios dejan de estar disponibles.
- Dashboard / Usuarios (solo administrador): listado, alta de usuarios con elección de perfil mediante radio buttons, y baja y alta lógica de usuarios. Un usuario deshabilitado no puede ingresar y es notificado al intentar el login.
- Dashboard / Estadísticas (solo administrador): tres gráficos de tipos distintos (torta, líneas y barras) con lapso de tiempo elegible.
- PWA (manifest, iconos propios y service worker), 3 pipes propias y 3 directivas propias.
- Backend: controller de Usuarios y controller de Estadísticas protegidos por un guard de roles que valida que el token sea de un administrador.

## Funcionalidades del Sprint #4

**Pantallas y comportamiento (frontend)**

- **Administrador en Publicaciones:** si el usuario logueado es administrador, cada publicación ajena muestra el botón "Dar de baja", con modal de confirmación. La baja es lógica: la publicación y sus comentarios dejan de estar disponibles.
- **Dashboard / Usuarios (`/dashboard/usuarios`):** solo administradores (`adminGuard`, carga diferida).
  - Listado de usuarios con su foto, datos, perfil y estado.
  - Formulario de alta (Signal Forms) con los mismos datos que el registro y radio buttons para elegir el perfil "usuario" o "administrador".
  - Botones para deshabilitar y rehabilitar usuarios.
- **Login con usuario deshabilitado:** se muestra un modal que informa que la cuenta está deshabilitada.
- **Dashboard / Estadísticas (`/dashboard/estadisticas`):** solo administradores. Selector de lapso (desde / hasta, con validación) y tres gráficos hechos con Chart.js:
  - **Torta:** cantidad de publicaciones por usuario en el lapso.
  - **Líneas:** cantidad de comentarios por día en el lapso.
  - **Barras:** cantidad de comentarios en cada publicación en el lapso.
- **Menú:** los enlaces a Usuarios y Estadísticas solo se muestran al administrador.
- **PWA:** la aplicación se puede instalar y tiene service worker (ver notas del Sprint #4).
- **3 pipes propias** (`shared/pipes`):
  - `fechaRelativa`: muestra la fecha como "hace un momento", "hace 5 min", "hace 2 h", "hace 3 d" o, pasados 7 días, como fecha corta.
  - `etiquetaPerfil`: convierte `administrador` en "Administrador" y `usuario` en "Usuario".
  - `recortar`: recorta un texto largo y agrega puntos suspensivos.
- **3 directivas propias** (`shared/directivas`):
  - `appHighlight`: resalta un elemento al pasar el mouse.
  - `appImagenRota`: reemplaza por una imagen de reemplazo cuando una imagen no se puede cargar.
  - `*appSoloAdmin` (estructural): muestra el elemento solo si el usuario es administrador.

**Backend**

- **Guard de roles:** `RolesGuard` y decorador `@Roles('administrador')`. Leen el perfil del token JWT. Sin token responde `401` y con token de un usuario común responde `403`.
- **Módulo Usuarios, controller (`/usuarios`, solo administrador):**
  - `GET`: listado de usuarios.
  - `POST`: alta de un usuario con perfil `usuario` o `administrador` (`multipart/form-data`, contraseña encriptada e imagen en Cloudinary).
  - `DELETE /:id`: deshabilita al usuario (baja lógica, `habilitado = false`).
  - `POST /:id/habilitar`: rehabilita al usuario (alta lógica).
- **Login:** si las credenciales son correctas pero el usuario está deshabilitado, responde `403` con un mensaje que el frontend muestra en un modal.
- **Módulo Publicaciones, controller de Estadísticas (`/estadisticas`, solo administrador):** tres `GET` con los parámetros `desde` y `hasta`, resueltos con agregaciones de MongoDB.

## Funcionalidades del Sprint #3

**Pantallas y comportamiento (frontend)**

- **Detalle de publicación (`/publicaciones/:id`):** publicación en tamaño grande con su sección de comentarios.
  - Formulario para escribir un comentario (máximo 500 caracteres, con contador).
  - Comentarios ordenados del más reciente al más antiguo, de a 10, con botón "Cargar más".
  - Edición de los comentarios propios: el comentario modificado se muestra como "(editado)".
- **Login y Registro:** toman el `access_token` de la respuesta y lo guardan en `localStorage`.
- **Pantalla de carga:** al iniciar la aplicación se muestra un spinner mientras se valida el token con `POST /auth/autorizar`. Si es válido, se continúa a Publicaciones; si no, se va a Login.
- **Sesión:**
  - Un interceptor agrega el token (`Authorization: Bearer`) a cada petición.
  - Si el token vence a los 15 minutos, la sesión se cierra y se vuelve al login con un aviso en modal.
  - Cuando faltan 5 minutos para el vencimiento aparece un modal que pregunta si se desea extender la sesión. Si se acepta, se llama a `POST /auth/refrescar` y se reemplaza el token por el nuevo.
  - Cualquier respuesta `401` del servidor cierra la sesión y redirige al login.
- **Guards de ruta:** las pantallas de la aplicación requieren sesión; Login y Registro solo se muestran a quien no la tiene.

**Backend**

- **Módulo Publicaciones, controller de comentarios:**
  - `POST` para agregar un comentario a una publicación. Se guardan el usuario (tomado del token) y la fecha.
  - `PUT` para modificar el mensaje de un comentario, solo por su autor. El comentario pasa a tener `modificado: true`.
  - `GET` para traer los comentarios de una publicación, paginados con `offset` y `limit`, del más reciente al más antiguo.
- **Módulo Autenticación:**
  - JWT con el identificador del usuario, su correo, su nombre de usuario y su rol (`usuario` o `administrador`). Vence a los 15 minutos.
  - `POST /auth/autorizar`: valida el token. Si es inválido o venció responde `401`; si es válido, devuelve los datos del usuario.
  - `POST /auth/refrescar`: valida el token y devuelve uno nuevo con el mismo contenido y 15 minutos de vigencia.
- Las rutas de publicaciones y comentarios requieren token. El usuario que realiza cada acción se toma del token, no del cuerpo de la petición.

## Tecnologías

- Angular 22 (standalone, Signals, Signal Forms, lazy loading)
- Angular Router, `HttpClient` e interceptores HTTP
- Angular Service Worker (PWA)
- Chart.js 4 (gráficos de las estadísticas)
- TypeScript 6.0
- RxJS 7.8 y Vitest 4
- NestJS 12
- MongoDB Atlas con Mongoose 9
- JWT (`@nestjs/jwt`, `@nestjs/passport` y `passport-jwt`)
- bcrypt (encriptación de contraseñas)
- class-validator (validación de datos del backend)
- helmet (cabeceras de seguridad)
- Cloudinary (almacenamiento de imágenes de perfil)
- Hosting: Vercel (frontend) y Render (backend)

## Arquitectura

```
┌──────────────────────┐        ┌──────────────────────┐        ┌──────────────────┐
│  Angular 22 (PWA)    │ ─────► │  NestJS 12           │ ─────► │  MongoDB Atlas   │
│  Vercel              │ ◄───── │  Render              │ ◄───── │  (Mongoose)      │
└──────────────────────┘        │                      │        └──────────────────┘
                                │                      │ ─────► ┌──────────────────┐
                                │                      │        │  Cloudinary      │
                                └──────────────────────┘        │  (imágenes)      │
                                                                └──────────────────┘
```

Piezas principales:

- **auth:** pantallas de login y registro, servicio de llamadas a la API (`login`, `registrar`, `autorizar`, `refrescar`) y validaciones compartidas.
- **core:** servicio de sesión (guarda el usuario y el token), interceptor HTTP, guards de ruta (`authGuard`, `guestGuard` y `adminGuard`), contador de sesión, servicio de modales y modelos de usuario, publicación y comentario.
- **layout:** estructura común de la aplicación con la barra de navegación (los enlaces de administración usan `*appSoloAdmin`).
- **publicaciones:** pantalla de listado y alta, componente `publicacion-card`, pantalla de detalle (`publicacion-detalle`), componente de comentarios (`comentarios`) y los servicios `PublicacionesApi` y `ComentariosApi`.
- **perfil:** pantalla Mi Perfil, que reutiliza `PublicacionesApi` para traer las últimas 3 publicaciones del usuario.
- **dashboard:** pantallas de administración, cargadas de forma diferida: `usuarios` (listado, alta y habilitación) y `estadisticas` (selector de lapso y gráficos), cada una con su servicio de API.
- **shared:** componente de modal reutilizable, pipes propias y directivas propias.
- **Backend:** el módulo Autenticación expone `/auth`, la estrategia JWT y el guard de roles; el módulo Usuarios maneja el esquema, el acceso a la base y el controller de administración `/usuarios`; el módulo Publicaciones expone `/publicaciones`, los comentarios y `/estadisticas` (controladores, servicios y esquemas); y el módulo de almacenamiento sube las imágenes a Cloudinary.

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
| `JWT_SECRET` | Clave con la que se firman y verifican los tokens JWT (obligatoria: sin ella el servidor no arranca) |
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

Compilar la versión de producción (en esta versión se activa el service worker de la PWA):

```bash
npm run build
```

## Rutas de la aplicación

| Ruta | Vista | Acceso |
| --- | --- | --- |
| `/login` | Inicio de sesión | Solo sin sesión (con sesión redirige a Publicaciones) |
| `/registro` | Registro de usuario | Solo sin sesión (con sesión redirige a Publicaciones) |
| `/publicaciones` | Listado, alta, "Me gusta" y eliminación de publicaciones (baja de cualquier publicación para el administrador) | Requiere sesión |
| `/publicaciones/:id` | Detalle de una publicación con sus comentarios | Requiere sesión |
| `/perfil` | Mi Perfil con las últimas 3 publicaciones | Requiere sesión |
| `/dashboard/usuarios` | Listado, alta y habilitación de usuarios | Solo administrador |
| `/dashboard/estadisticas` | Gráficos de estadísticas por lapso | Solo administrador |

La ruta raíz lleva a Publicaciones si hay una sesión iniciada y a Login si no. Las rutas desconocidas redirigen a Login. Si el token no es válido, la aplicación redirige a Login.

## API REST

Salvo `register` y `login`, todas las rutas requieren el encabezado `Authorization: Bearer <token>`. Sin token válido responden `401`.

**Autenticación**

| Método | Ruta | Descripción | Respuestas |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Registra un usuario (`multipart/form-data`, con `imagenPerfil` opcional). Devuelve `access_token` y los datos del usuario | `201` creado, `400` datos inválidos, `409` correo o usuario ya registrado |
| `POST` | `/auth/login` | Ingresa con correo o nombre de usuario y contraseña. Devuelve `access_token` y los datos del usuario | `200`, `400` datos inválidos, `401` credenciales inválidas, `403` usuario deshabilitado |
| `POST` | `/auth/autorizar` | Valida el token y devuelve los datos del usuario | `200`, `401` token inválido o vencido |
| `POST` | `/auth/refrescar` | Valida el token y devuelve un `access_token` nuevo (mismo contenido, 15 minutos de vigencia) | `200`, `401` token inválido o vencido |

**Publicaciones**

| Método | Ruta | Descripción | Respuestas |
| --- | --- | --- | --- |
| `POST` | `/publicaciones` | Crea una publicación (`titulo`, `mensaje` e `imagen` opcional). El autor sale del token | `201` creada, `400` datos inválidos, `401` |
| `GET` | `/publicaciones` | Lista las publicaciones activas. Parámetros: `orden` (`fecha` por defecto o `likes`), `usuarioId` (filtra por usuario), `limit` (por defecto 10) y `offset` (por defecto 0) | `200` con `items`, `total`, `limit` y `offset`; `400` si `limit` u `offset` no son válidos; `401` |
| `GET` | `/publicaciones/:id` | Devuelve una publicación activa | `200`, `400` ID inválido, `401`, `404` no existe o está dada de baja |
| `DELETE` | `/publicaciones/:id` | Baja lógica. Solo el creador o un administrador | `200`, `401`, `403` sin permiso, `404` no existe |
| `POST` | `/publicaciones/:id/like` | Da "Me gusta". Un solo "Me gusta" por usuario | `201`, `401`, `404` no existe, `409` ya lo había dado |
| `DELETE` | `/publicaciones/:id/like` | Quita el "Me gusta". Solo si lo había dado | `200`, `401`, `404` no existe la publicación o no había dado "Me gusta" |

**Comentarios**

| Método | Ruta | Descripción | Respuestas |
| --- | --- | --- | --- |
| `POST` | `/publicaciones/:id/comentarios` | Agrega un comentario (`mensaje`, hasta 500 caracteres). Se guardan el usuario (del token) y la fecha | `201` creado, `400` mensaje inválido o ID inválido, `401`, `404` la publicación no existe |
| `PUT` | `/publicaciones/:id/comentarios/:comentarioId` | Modifica el mensaje de un comentario propio y lo marca con `modificado: true` | `200`, `400`, `401`, `403` no es el autor, `404` no existe |
| `GET` | `/publicaciones/:id/comentarios` | Lista los comentarios de la publicación, del más reciente al más antiguo. Parámetros: `limit` (por defecto 10) y `offset` (por defecto 0) | `200` con `items`, `total`, `limit` y `offset`; `400` si `limit` u `offset` no son válidos; `401`; `404` la publicación no existe |

**Usuarios (solo administrador)**

Requieren token de administrador: sin token responden `401` y con token de un usuario común responden `403`.

| Método | Ruta | Descripción | Respuestas |
| --- | --- | --- | --- |
| `GET` | `/usuarios` | Lista los usuarios | `200`, `401`, `403` |
| `POST` | `/usuarios` | Da de alta un usuario con perfil `usuario` o `administrador` (`multipart/form-data`, con `imagenPerfil` opcional). No devuelve token | `201` creado, `400` datos inválidos, `401`, `403`, `409` correo o usuario ya registrado |
| `DELETE` | `/usuarios/:id` | Deshabilita al usuario (baja lógica) | `200`, `401`, `403`, `404` no existe |
| `POST` | `/usuarios/:id/habilitar` | Rehabilita a un usuario deshabilitado (alta lógica) | `200`, `401`, `403`, `404` no existe |

**Estadísticas (solo administrador)**

Parámetros obligatorios: `desde` y `hasta`, con formato `AAAA-MM-DD`. El día `hasta` se incluye en el lapso. No se cuentan las publicaciones dadas de baja ni sus comentarios. Sin token responden `401`, con token de un usuario común `403`, y `400` si falta un parámetro, el formato es inválido, la fecha no existe o `desde` es posterior a `hasta`.

| Método | Ruta | Descripción | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/estadisticas/publicaciones-por-usuario` | Cantidad de publicaciones por usuario en el lapso | `200` con `[{ usuarioId, nombreUsuario, cantidad }]` |
| `GET` | `/estadisticas/comentarios` | Cantidad de comentarios por día en el lapso | `200` con `[{ fecha, cantidad }]` |
| `GET` | `/estadisticas/comentarios-por-publicacion` | Cantidad de comentarios en cada publicación en el lapso | `200` con `[{ publicacionId, titulo, cantidad }]` |

Ejemplos:

```
GET /publicaciones?orden=likes&limit=10&offset=0
GET /publicaciones?usuarioId=<id>&limit=3&offset=0
GET /publicaciones/<id>/comentarios?limit=10&offset=10
GET /estadisticas/comentarios?desde=2026-11-01&hasta=2026-11-30
```

**Token JWT:** contiene el identificador del usuario (`sub`), su correo, su nombre de usuario y su rol (`perfil`). Vence a los 15 minutos.

## Modelo de datos

Colección `usuarios` en MongoDB (sin cambios de estructura desde el Sprint #1; el campo `habilitado` se usa desde este sprint para la baja y alta lógica):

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
| `habilitado` | booleano | Por defecto `true`; pasa a `false` cuando el administrador deshabilita al usuario |

Colección `publicaciones` en MongoDB (sin cambios respecto del Sprint #2):

| Campo | Tipo | Detalle |
| --- | --- | --- |
| `titulo` | texto | Obligatorio |
| `mensaje` | texto | Obligatorio |
| `imagen` | texto | URL de la imagen, o `null` si no tiene |
| `usuarioId` | texto | Identificador del usuario creador |
| `activo` | booleano | Por defecto `true`; pasa a `false` con la baja lógica |
| `eliminadoAt` | fecha | Fecha de la baja lógica, o `null` |
| `likes` | lista | Objetos `{ userId, createdAt }`, uno por usuario que dio "Me gusta" |
| `createdAt`, `updatedAt` | fecha | Generadas automáticamente |

Colección `comentarios` en MongoDB (sin cambios respecto del Sprint #3):

| Campo | Tipo | Detalle |
| --- | --- | --- |
| `publicacionId` | texto | Identificador de la publicación comentada |
| `usuarioId` | texto | Identificador del usuario que comentó (sale del token) |
| `mensaje` | texto | Obligatorio, hasta 500 caracteres |
| `modificado` | booleano | Por defecto `false`; pasa a `true` cuando el autor edita el mensaje |
| `createdAt`, `updatedAt` | fecha | Generadas automáticamente (`createdAt` es la fecha del comentario) |

Los comentarios de una publicación dada de baja dejan de estar accesibles porque se consultan a través de la publicación. Las imágenes no se guardan en la base: solo su URL.

## Estructura del proyecto

```
backend/src/
├── autenticacion/
│   ├── dto/
│   │   ├── login.dto.ts
│   │   └── register.dto.ts
│   ├── autenticacion.controller.ts
│   ├── autenticacion.module.ts
│   ├── autenticacion.service.ts
│   ├── jwt.strategy.ts
│   ├── request-autenticado.ts
│   ├── roles.decorator.ts
│   └── roles.guard.ts
├── publicaciones/
│   ├── dto/
│   │   ├── comentario.dto.ts
│   │   └── crear-publicacion.dto.ts
│   ├── comentario.schema.ts
│   ├── comentarios.controller.ts
│   ├── comentarios.service.ts
│   ├── estadisticas.controller.ts
│   ├── estadisticas.service.ts
│   ├── publicacion.schema.ts
│   ├── publicaciones.controller.ts
│   ├── publicaciones.module.ts
│   ├── publicaciones.service.ts
│   └── rango-fechas.ts
├── storage/
│   ├── storage.module.ts
│   └── storage.service.ts
├── usuarios/
│   ├── usuario.schema.ts
│   ├── usuarios.controller.ts
│   ├── usuarios.module.ts
│   └── usuarios.service.ts
├── app.controller.spec.ts
├── app.controller.ts
├── app.service.ts
├── app.module.ts
└── main.ts


frontend/
├── ngsw-config.json
├── public/
│   ├── icons/                      (iconos de la PWA)
│   ├── manifest.webmanifest
│   └── mate.svg
└── src/app/
    ├── auth/
    │   ├── login/
    │   ├── registro/
    │   ├── auth-api.ts
    │   └── validaciones.ts
    ├── core/
    │   ├── auth-interceptor.ts
    │   ├── comentarios.ts
    │   ├── contador-sesion.ts
    │   ├── guards.ts
    │   ├── modal-service.ts
    │   ├── publicacion.ts
    │   ├── sesion-service.ts
    │   └── usuario.ts
    ├── dashboard/
    │   ├── usuarios/
    │   │   ├── dashboard-usuarios.ts
    │   │   ├── usuario-alta.ts
    │   │   └── usuarios-api.ts
    │   └── estadisticas/
    │       ├── dashboard-estadisticas.ts
    │       └── estadisticas-api.ts
    ├── layout/
    ├── perfil/
    ├── publicaciones/
    │   ├── comentarios/
    │   ├── publicacion-card/
    │   ├── publicacion-detalle/
    │   ├── comentarios-api.ts
    │   ├── publicaciones-api.ts
    │   └── publicaciones.ts
    ├── shared/
    │   ├── directivas/
    │   │   ├── highlight.ts
    │   │   ├── imagen-rota.ts
    │   │   └── solo-admin.ts
    │   ├── modal/
    │   └── pipes/
    │       ├── etiqueta-perfil.ts
    │       ├── fecha-relativa.ts
    │       └── recortar.ts
    ├── app.config.ts
    ├── app.css
    ├── app.html
    ├── app.routes.ts
    └── app.ts
```

(Cada componente tiene además sus archivos `.html` y `.css`.)

## Notas del Sprint #4

- **PWA:** el service worker solo se activa en la versión de producción (`npm run build`), no con `ng serve`. El manifest se llama "Mate" e incluye los iconos propios de la aplicación. En `ngsw-config.json` los archivos de la aplicación se precargan y las respuestas de la API se guardan con la estrategia `freshness` (primero la red y, si falla, la caché). Las peticiones `POST`, `PUT` y `DELETE` no se guardan en caché.
- **Baja lógica de publicaciones:** al dar de baja una publicación, esta y sus comentarios dejan de estar disponibles (la API responde `404`).
- **Usuarios deshabilitados:** no pueden iniciar sesión y son notificados con un modal. Si la contraseña es incorrecta, la respuesta sigue siendo `401` para no revelar el estado de la cuenta. Un usuario que ya tenía un token vigente puede seguir usando la aplicación hasta que ese token venza (15 minutos), ya que la consigna pide notificar al intentar el login.
- **Estadísticas:** los lapsos se calculan por día en horario de Argentina (UTC-3) y el día `hasta` se incluye. Los gráficos de comentarios muestran un punto por cada día que tuvo comentarios.
- Todos los avisos y confirmaciones de la aplicación usan modales; no se utiliza `alert()`.

## Notas del Sprint #3

- El token se guarda en `localStorage` junto con los datos del usuario.
- El token vence a los 15 minutos. El modal para extender la sesión aparece cuando faltan 5 minutos para el vencimiento; si no se extiende, la sesión se cierra al vencer el token.
- La paginación de comentarios se resuelve con `offset` y `limit` en la API y con el botón "Cargar más" en el frontend.
- La imagen de una publicación se carga como URL; en la base se guarda solo esa URL, sin el archivo.

## Autor y contexto académico

Trabajo práctico N.º 2 de Programación IV, UTN Facultad Regional Avellaneda, Tecnicatura Universitaria en Programación.

## Licencia

Este proyecto fue desarrollado con fines académicos.

