# Mate - Red Social

Aplicación web de red social desarrollada para la asignatura Programación IV de la Universidad Tecnológica Nacional, Facultad Regional Avellaneda (UTN FRA), Tecnicatura Universitaria en Programación. Esta rama corresponde al **Sprint #6** del Trabajo Práctico #2 (incluye el contenido acumulativo de los Sprints #1, #2, #3, #4 y #5).

Mate es una red social donde los usuarios se registran, ingresan, gestionan su perfil, publican mensajes con imagen opcional, reaccionan con "Me gusta", comentan, guardan y comparten publicaciones. Los administradores pueden dar de baja publicaciones, gestionar usuarios y ver estadísticas. El frontend está construido con Angular 22 (componentes standalone, Signals y Signal Forms) y el backend con NestJS y MongoDB.

- **Alumno:** Victor Amaya Gomez (GitHub: [VictorAmaya99](https://github.com/VictorAmaya99))
- **URL de la aplicación:** https://mate-red-social.vercel.app
- **URL de la API:** https://mate-api-7qvy.onrender.com
- **Repositorio:** https://github.com/VictorAmaya99/mate-red-social

> **Aviso:** la API está en el plan gratuito de Render y se duerme tras 15 minutos sin tráfico. La primera petición después de ese tiempo puede tardar hasta 30 segundos en responder. No es un error: el servidor está despertando.

## Índice

1. [Acceso para la corrección](#acceso-para-la-corrección)
2. [Accesos directos para la app](#accesos-directos-para-la-app)
3. [Descripción de cada sprint](#descripción-de-cada-sprint)
4. [Funcionalidades del Sprint #6](#funcionalidades-del-sprint-6)
5. [Funcionalidades del Sprint #5](#funcionalidades-del-sprint-5)
6. [Funcionalidades del Sprint #4](#funcionalidades-del-sprint-4)
7. [Tecnologías](#tecnologías)
8. [Arquitectura](#arquitectura)
9. [Decisiones de arquitectura: sesión y token](#decisiones-de-arquitectura-sesión-y-token)
10. [Requisitos](#requisitos)
11. [Configuración](#configuración)
12. [Instalación y ejecución](#instalación-y-ejecución)
13. [Rutas de la aplicación](#rutas-de-la-aplicación)
14. [API REST](#api-rest)
15. [Modelo de datos](#modelo-de-datos)
16. [Estructura del proyecto](#estructura-del-proyecto)
17. [Notas del Sprint #6](#notas-del-sprint-6)
18. [Notas del Sprint #5](#notas-del-sprint-5)
19. [Notas del Sprint #4](#notas-del-sprint-4)
20. [Autor y contexto académico](#autor-y-contexto-académico)

## Acceso para la corrección

Para probar la aplicación:

1. Entrar a `/registro` y completar el formulario (la imagen de perfil es opcional), o usar uno de los accesos directos de abajo.
2. Entrar a `/login` con el correo o el nombre de usuario y la contraseña. Al ingresar se guarda el token y la aplicación lleva a Publicaciones.
3. En Publicaciones se puede:
   - crear una publicación (título, mensaje y URL de imagen opcional);
   - ordenar el listado por fecha, por cantidad de "Me gusta", de veces guardada o de veces compartida;
   - dar y quitar "Me gusta";
   - eliminar las publicaciones propias;
   - seguir bajando: las publicaciones se cargan solas (scroll infinito) y las nuevas aparecen arriba automáticamente.
   - guardar y quitar publicaciones de tus guardadas (el botón indica si ya está guardada) y verlas en **Guardados**;
   - compartir una publicación con otro usuario (botón "Compartir") y ver en **Compartidos** las que te compartieron, con quién las compartió.
4. Al tocar el título de una publicación (o "Ver comentarios") se abre el **detalle**, donde se puede:
   - leer la publicación y sus comentarios (los más recientes primero);
   - escribir un comentario;
   - cargar más comentarios con el botón "Cargar más";
   - editar los comentarios propios (quedan marcados como "editado").
5. Desde "Mi Perfil" se ven todos los datos del usuario, su foto y sus últimas 3 publicaciones con sus comentarios.
   - Al tocar el nombre o la foto de otro usuario (en el listado, el detalle o los comentarios) se abre su perfil, con sus datos y sus últimas 3 publicaciones.
6. La sesión dura 15 minutos. Cuando faltan 5 minutos para que venza, aparece un modal que permite extenderla.
7. **Administrador** (por ejemplo `admin200`): además de lo anterior, ve en el menú los enlaces **Usuarios** y **Estadísticas**, y en Publicaciones aparece el botón "Dar de baja" en las publicaciones ajenas.
   - **Usuarios** (`/dashboard/usuarios`): listado, alta de usuarios con perfil "usuario" o "administrador", y deshabilitar o rehabilitar cuentas.
   - **Estadísticas** (`/dashboard/estadisticas`): se elige un lapso de fechas y se muestran seis gráficos (tres del Sprint #4 y tres del Sprint #5).
8. Un usuario deshabilitado no puede ingresar: al intentar el login se le avisa con un modal.

El registro público (`/registro`) siempre crea usuarios comunes. Para crear un usuario administrador hay que darlo de alta desde Dashboard / Usuarios, con una cuenta de administrador.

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
- Autor real (corrección posterior al feedback): publicaciones, detalle, comentarios y Mi Perfil muestran el nombre de usuario y la foto del autor. El backend agrega el campo `autor` a cada publicación y comentario.

**Sprint #4 — Administración, estadísticas y PWA**

- Baja lógica de publicaciones por el administrador: la publicación y sus comentarios dejan de estar disponibles.
- Dashboard / Usuarios (solo administrador): listado, alta de usuarios con elección de perfil mediante radio buttons, y baja y alta lógica de usuarios. Un usuario deshabilitado no puede ingresar y es notificado al intentar el login.
- Dashboard / Estadísticas (solo administrador): tres gráficos de tipos distintos (torta, líneas y barras) con lapso de tiempo elegible.
- PWA (manifest, iconos propios y service worker), 3 pipes propias y 3 directivas propias.
- Backend: controller de Usuarios y controller de Estadísticas protegidos por un guard de roles que valida que el token sea de un administrador.

**Sprint #5 (Recuperatorio) — Perfiles, scroll infinito y estadísticas adicionales**

- Perfil de otros usuarios: al tocar el nombre o la foto de un autor se abre su perfil con sus datos y sus últimas 3 publicaciones. El administrador mantiene la baja lógica de publicaciones.
- Scroll infinito en Publicaciones: reemplaza la paginación con botón. Las publicaciones nuevas aparecen solas arriba de la lista.
- Dashboard / Estadísticas: tres gráficos nuevos (ingresos por usuario, visitas a mi perfil por día y "Me gusta" otorgados por día).
- Backend: registro de ingresos (log in) y de visitas a perfiles, ruta `GET /perfiles/:id` y tres rutas nuevas de estadísticas.

**Sprint #6 — Guardados y compartidos**

- Guardar una publicación o quitarla de las guardadas, con un indicador que muestra si ya está guardada, en la tarjeta y en el detalle.
- Pantalla **Guardados**: todas las publicaciones que guardó el usuario, con las mismas acciones que el listado.
- Botón **Compartir**: abre un modal para elegir a qué usuario se le comparte la publicación.
- Pantalla **Compartidos**: las publicaciones que otros usuarios compartieron con el usuario logueado, indicando quién realizó cada acción de compartir.
- Dos ordenamientos nuevos: por cantidad de veces que se guardó la publicación y por cantidad de veces que se compartió.
- Backend: rutas para guardar, quitar de guardados, compartir y listar las compartidas, nueva colección `compartidos` y la lógica de los nuevos ordenamientos.

## Funcionalidades del Sprint #6

**Pantallas y comportamiento (frontend)**

- **Guardar y quitar (tarjeta y detalle):** la etiqueta del botón indica el estado: "☆ Guardar (n)" si la publicación no está guardada y "★ Guardada (quitar) (n)" si lo está, donde n es la cantidad de usuarios que la guardaron. El botón se bloquea mientras se espera al servidor para evitar el doble clic.
- **Guardados (`/guardados`):** requiere sesión.
  - Lista las publicaciones que guardó el usuario, con scroll infinito y el mismo selector de orden que Publicaciones.
  - Al quitar una publicación de guardados, la tarjeta sale de la lista. Si no hay ninguna, se muestra un mensaje de lista vacía.
- **Compartir:** botón en la tarjeta y en el detalle.
  - Abre un modal con la lista de usuarios (sin incluir al propio), con foto o inicial y un buscador por texto.
  - Al elegir un usuario se comparte la publicación y se muestra un modal de éxito. Si falla (por ejemplo, ya se la compartiste a esa persona), se muestra un modal de error y el de compartir queda abierto para elegir a otro.
- **Compartidos (`/compartidos`):** requiere sesión.
  - Muestra las publicaciones que otros usuarios compartieron con el usuario logueado. Arriba de cada tarjeta aparece "Compartido por @usuario" (con enlace a su perfil) y la fecha relativa.
  - Si dos personas comparten la misma publicación, aparece dos veces. Desde esta pantalla se puede dar "Me gusta" y guardar.
- **Ordenamientos:** el selector de Publicaciones (y el de Guardados) ofrece cuatro opciones: fecha, "Me gusta", más guardadas y más compartidas.

**Backend**

- **Guardados:** cada publicación tiene la lista `guardados` con los ids de los usuarios que la guardaron. `POST /publicaciones/:id/guardar` y `POST /publicaciones/:id/quitar-guardado` toman el usuario del token.
- **Compartidos:** colección nueva `compartidos`, con un documento por cada vez que un usuario comparte una publicación con otro. Así se sabe quién compartió y se pueden contar las veces. `POST /publicaciones/:id/compartir` guarda la acción y `GET /publicaciones/compartidas` lista lo compartido con el usuario del token, junto con quién lo compartió.
- **Listado:** `GET /publicaciones` acepta `guardadas=true` (solo las guardadas por el usuario del token) y los órdenes `guardados` y `compartidos`, resueltos con agregaciones de MongoDB.
- **Perfiles:** `GET /perfiles` devuelve la lista de usuarios habilitados que usa el modal de compartir.
- Pruebas unitarias de los servicios nuevos, de los listados con los órdenes nuevos y de las rutas HTTP nuevas.

## Funcionalidades del Sprint #5

**Pantallas y comportamiento (frontend)**

- **Perfil de otros usuarios (`/usuarios/:id`):** requiere sesión.
  - Se llega tocando el nombre o la foto del autor en el listado de publicaciones, en el detalle y en los comentarios.
  - Muestra los datos del usuario y sus últimas 3 publicaciones con sus comentarios (no muestra el correo).
  - El administrador mantiene el botón "Dar de baja" en cada publicación, con modal de confirmación (baja lógica).
  - Si el id es el propio, redirige a Mi Perfil, para no contar una visita a uno mismo. Si el usuario no existe, muestra un mensaje.
- **Scroll infinito (`/publicaciones`):** reemplaza el botón "Cargar más".
  - Un `IntersectionObserver` vigila un elemento al final de la lista y, cuando entra en pantalla, pide la página siguiente (10 publicaciones).
  - No hay cargas simultáneas ni publicaciones repetidas (se compara por `_id`), y si una carga falla aparece un botón "Reintentar".
  - **Publicaciones nuevas automáticas:** cada 25 segundos se consulta al servidor y las publicaciones nuevas se agregan arriba. Solo ocurre con el orden por fecha y con la pestaña visible; al volver a la pestaña se revisa enseguida.
- **Dashboard / Estadísticas (`/dashboard/estadisticas`):** tres gráficos nuevos con el mismo selector de lapso que los anteriores:
  - **Barras:** cantidad de ingresos (log in) por usuario.
  - **Líneas:** cantidad de visitas por día a mi perfil (del administrador logueado), sin contar las visitas propias.
  - **Líneas:** cantidad de "Me gusta" otorgados por día.

**Backend**

- **Ingresos:** cada login exitoso guarda un documento en la colección `ingresos`. Un login con contraseña incorrecta o de un usuario deshabilitado no cuenta, y el registro tampoco.
- **Visitas:** al pedir el perfil de otra persona se guarda un documento en la colección `visitas` (perfil visitado, visitante y fecha). Las visitas al propio perfil no se guardan.
- **Perfiles (`GET /perfiles/:id`):** cualquier usuario con sesión. Devuelve los datos públicos (nunca la contraseña ni el correo) y registra la visita si corresponde.
- **Estadísticas:** tres `GET` nuevos con `desde` y `hasta` (solo administrador): `ingresos-por-usuario`, `visitas-a-mi-perfil` y `likes-por-dia`.
- Pruebas unitarias de los métodos nuevos de `UsuariosService` y de `EstadisticasService`.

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
- **perfil:** pantalla Mi Perfil, que reutiliza `PublicacionesApi` para traer las últimas 3 publicaciones del usuario. También tiene la pantalla de perfil de otro usuario (`perfil-otro-usuario`), que usa `PerfilesApi` para pedir los datos y registrar la visita.
- **dashboard:** pantallas de administración, cargadas de forma diferida: `usuarios` (listado, alta y habilitación) y `estadisticas` (selector de lapso y gráficos), cada una con su servicio de API.
- **shared:** componente de modal reutilizable, pipes propias y directivas propias.
- **Backend:** el módulo Autenticación expone `/auth`, la estrategia JWT y el guard de roles; el módulo Usuarios maneja el esquema, el acceso a la base, el controller de administración `/usuarios`, el controller de perfiles `/perfiles` y el registro de ingresos y visitas; el módulo Publicaciones expone `/publicaciones`, los comentarios y `/estadisticas` (controladores, servicios y esquemas); y el módulo de almacenamiento sube las imágenes a Cloudinary.

## Decisiones de arquitectura: sesión y token

**Dónde se guarda el token.** El token y el usuario se guardan en localStorage
(`mate_token` y `mate_usuario`). Se eligió porque el frontend (Vercel) y la API
(Render) están en dominios distintos, y el token viaja en el header
`Authorization: Bearer`, que un único interceptor HTTP agrega a cada petición.
Además la sesión sobrevive a recargar la página. LocalStorage es legible
por JavaScript; se mitiga con un vencimiento corto (15 minutos) y con helmet en la API.

**Cómo se renueva el token.** El JWT vence a los 15 minutos. El contador de sesión
lee la fecha de vencimiento (`exp`) de la payload y, cuando faltan 5 minutos, abre
un modal para extender la sesión. Si el usuario acepta, el frontend llama a
`POST /auth/refrescar` con el token actual. El backend lo valida y devuelve uno
nuevo con la misma payload y otros 15 minutos. El frontend lo guarda y reprograma
los temporizadores. Si el token vence o cualquier petición devuelve 401, se cierra
la sesión y se redirige a `/login`. Al abrir la app, `POST /auth/autorizar` valida
el token guardado antes de entrar.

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
| `/publicaciones` | Listado con scroll infinito, alta, "Me gusta" y eliminación de publicaciones (baja de cualquier publicación para el administrador) | Requiere sesión |
| `/publicaciones/:id` | Detalle de una publicación con sus comentarios | Requiere sesión |
| `/perfil` | Mi Perfil con las últimas 3 publicaciones | Requiere sesión |
| `/usuarios/:id` | Perfil de otro usuario con sus datos y sus últimas 3 publicaciones (el administrador puede dar de baja publicaciones) | Requiere sesión |
| `/guardados` | Publicaciones que guardó el usuario, con scroll infinito y selector de orden | Requiere sesión |
| `/compartidos` | Publicaciones que otros usuarios compartieron con el usuario, indicando quién las compartió | Requiere sesión |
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
| `GET` | `/publicaciones` | Lista las publicaciones activas. Parámetros: `orden` (`fecha` por defecto, `likes`, `guardados` o `compartidos`), `guardadas` (`true` devuelve solo las que guardó el usuario del token), `usuarioId` (filtra por usuario), `limit` (por defecto 10, máximo 50) y `offset` (por defecto 0) | `200` con `items`, `total`, `limit` y `offset`; `400` si `limit`, `offset`, `orden` o `guardadas` no son válidos; `401` |
| `GET` | `/publicaciones/:id` | Devuelve una publicación activa | `200`, `400` ID inválido, `401`, `404` no existe o está dada de baja |
| `DELETE` | `/publicaciones/:id` | Baja lógica. Solo el creador o un administrador | `200`, `401`, `403` sin permiso, `404` no existe |
| `POST` | `/publicaciones/:id/like` | Da "Me gusta". Un solo "Me gusta" por usuario | `201`, `401`, `404` no existe, `409` ya lo había dado |
| `DELETE` | `/publicaciones/:id/like` | Quita el "Me gusta". Solo si lo había dado | `200`, `401`, `404` no existe la publicación o no había dado "Me gusta" |
| `POST` | `/publicaciones/:id/guardar` | Guarda la publicación en los guardados del usuario del token. Devuelve la publicación actualizada | `201`, `400` ID inválido, `401`, `404` no existe o está dada de baja, `409` ya la tenía guardada |
| `POST` | `/publicaciones/:id/quitar-guardado` | Quita la publicación de los guardados del usuario del token (es un `POST` porque así lo pide la consigna). Solo si la tenía guardada | `200`, `400` ID inválido, `401`, `404` no existe, está dada de baja o no la tenía guardada |
| `POST` | `/publicaciones/:id/compartir` | Comparte la publicación con otro usuario (`destinatarioId` en el body). Quien comparte sale del token. Se puede compartir una publicación propia, pero no con uno mismo | `201` con el registro creado, `400` datos inválidos o destinatario igual a quien comparte, `401`, `404` la publicación o el destinatario no existen (o el destinatario está deshabilitado), `409` ya se la había compartido a esa persona |
| `GET` | `/publicaciones/compartidas` | Lista las publicaciones que otros usuarios compartieron con el usuario del token, con quién las compartió (`compartidoPor`) y cuándo (`compartidoAt`). Parámetros: `limit` y `offset`. No incluye las publicaciones dadas de baja | `200` con `items`, `total`, `limit` y `offset`; `401` |

**Comentarios**

| Método | Ruta | Descripción | Respuestas |
| --- | --- | --- | --- |
| `POST` | `/publicaciones/:id/comentarios` | Agrega un comentario (`mensaje`, hasta 500 caracteres). Se guardan el usuario (del token) y la fecha | `201` creado, `400` mensaje inválido o ID inválido, `401`, `404` la publicación no existe |
| `PUT` | `/publicaciones/:id/comentarios/:comentarioId` | Modifica el mensaje de un comentario propio y lo marca con `modificado: true` | `200`, `400`, `401`, `403` no es el autor, `404` no existe |
| `GET` | `/publicaciones/:id/comentarios` | Lista los comentarios de la publicación, del más reciente al más antiguo. Parámetros: `limit` (por defecto 10) y `offset` (por defecto 0) | `200` con `items`, `total`, `limit` y `offset`; `400` si `limit` u `offset` no son válidos; `401`; `404` la publicación no existe |

**Perfiles (cualquier usuario con sesión)**

| Método | Ruta | Descripción | Respuestas |
| --- | --- | --- | --- |
| `GET` | `/perfiles` | Lista los usuarios habilitados (sin quien consulta), en orden alfabético, con `{ id, nombreUsuario, nombre, apellido, imagenPerfil }`. Se usa para elegir a quién compartir una publicación | `200`, `401` |
| `GET` | `/perfiles/:id` | Devuelve los datos públicos del usuario: nombre, apellido, nombre de usuario, descripción, fecha de nacimiento, imagen, perfil y fecha de alta (nunca la contraseña ni el correo). Registra una visita si quien consulta es otra persona | `200`, `401`, `404` el usuario no existe o el ID es inválido |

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
| `GET` | `/estadisticas/ingresos-por-usuario` | Cantidad de ingresos (log in) por usuario en el lapso | `200` con `[{ usuarioId, nombreUsuario, cantidad }]` |
| `GET` | `/estadisticas/visitas-a-mi-perfil` | Cantidad de visitas por día al perfil del administrador que hace la petición (el id sale del token y no se cuentan las visitas propias) | `200` con `[{ fecha, cantidad }]` |
| `GET` | `/estadisticas/likes-por-dia` | Cantidad de "Me gusta" otorgados por día en el lapso (se cuentan los vigentes) | `200` con `[{ fecha, cantidad }]` |

Ejemplos:

```
GET /publicaciones?orden=likes&limit=10&offset=0
GET /publicaciones?guardadas=true&orden=guardados&limit=10&offset=0
GET /publicaciones/compartidas?limit=10&offset=0
GET /publicaciones?usuarioId=<id>&limit=3&offset=0
GET /publicaciones/<id>/comentarios?limit=10&offset=10
GET /estadisticas/comentarios?desde=2026-11-01&hasta=2026-11-30
GET /estadisticas/likes-por-dia?desde=2026-11-01&hasta=2026-11-30
GET /perfiles/<id>
```

**Token JWT:** contiene el identificador del usuario (`sub`), su correo, su nombre de usuario y su rol (`perfil`). Vence a los 15 minutos.

**Autor:** las publicaciones y los comentarios devuelven el campo `autor` con `{ id, nombreUsuario, nombre, apellido, imagenPerfil }` (nunca la contraseña ni el correo), o `null` si el usuario ya no existe.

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

Colección `publicaciones` en MongoDB (en el Sprint #6 se agregó el campo `guardados`):

| Campo | Tipo | Detalle |
| --- | --- | --- |
| `titulo` | texto | Obligatorio |
| `mensaje` | texto | Obligatorio |
| `imagen` | texto | URL de la imagen, o `null` si no tiene |
| `usuarioId` | texto | Identificador del usuario creador |
| `activo` | booleano | Por defecto `true`; pasa a `false` con la baja lógica |
| `eliminadoAt` | fecha | Fecha de la baja lógica, o `null` |
| `likes` | lista | Objetos `{ userId, createdAt }`, uno por usuario que dio "Me gusta" |
| `guardados` | lista | Identificadores (texto) de los usuarios que guardaron la publicación. Por defecto vacía |
| `createdAt`, `updatedAt` | fecha | Generadas automáticamente |

Colección `comentarios` en MongoDB (sin cambios respecto del Sprint #3):

| Campo | Tipo | Detalle |
| --- | --- | --- |
| `publicacionId` | texto | Identificador de la publicación comentada |
| `usuarioId` | texto | Identificador del usuario que comentó (sale del token) |
| `mensaje` | texto | Obligatorio, hasta 500 caracteres |
| `modificado` | booleano | Por defecto `false`; pasa a `true` cuando el autor edita el mensaje |
| `createdAt`, `updatedAt` | fecha | Generadas automáticamente (`createdAt` es la fecha del comentario) |

Colección `ingresos` en MongoDB (Sprint #5): un documento por cada login exitoso.

| Campo | Tipo | Detalle |
| --- | --- | --- |
| `usuarioId` | texto | Identificador del usuario que ingresó (con índice) |
| `createdAt` | fecha | Fecha del ingreso, generada automáticamente (no tiene `updatedAt`) |

Colección `visitas` en MongoDB (Sprint #5): un documento por cada visita al perfil de otra persona.

| Campo | Tipo | Detalle |
| --- | --- | --- |
| `perfilId` | texto | Identificador del usuario cuyo perfil fue visitado (con índice) |
| `visitanteId` | texto | Identificador de quien visitó el perfil |
| `createdAt` | fecha | Fecha de la visita, generada automáticamente (no tiene `updatedAt`) |

Colección `compartidos` en MongoDB (Sprint #6): un documento por cada vez que un usuario comparte una publicación con otro.

| Campo | Tipo | Detalle |
| --- | --- | --- |
| `publicacionId` | ObjectId | Publicación compartida |
| `deUsuarioId` | texto | Identificador de quien comparte (sale del token) |
| `aUsuarioId` | texto | Identificador del usuario que recibe la publicación (con índice) |
| `createdAt` | fecha | Fecha en que se compartió, generada automáticamente |

Un índice único sobre `publicacionId`, `deUsuarioId` y `aUsuarioId` impide compartir dos veces la misma publicación con la misma persona.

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
│   │   ├── compartir-publicacion.dto.ts
│   │   ├── crear-publicacion.dto.ts
│   │   ├── listar-compartidas.dto.ts
│   │   └── listar-publicaciones.dto.ts
│   ├── comentario.schema.ts
│   ├── comentarios.controller.ts
│   ├── comentarios.service.ts
│   ├── compartido.schema.ts
│   ├── compartidos.service.spec.ts
│   ├── compartidos.service.ts
│   ├── con-autor.ts
│   ├── estadisticas.controller.ts
│   ├── estadisticas.service.spec.ts
│   ├── estadisticas.service.ts
│   ├── publicacion.schema.ts
│   ├── publicaciones.controller.ts
│   ├── publicaciones.guardados.spec.ts
│   ├── publicaciones.listar-compartidos.spec.ts
│   ├── publicaciones.listar-guardados.spec.ts
│   ├── publicaciones.module.ts
│   ├── publicaciones.service.ts
│   ├── rango-fechas.ts
│   └── rutas-sprint6.spec.ts
├── storage/
│   ├── storage.module.ts
│   └── storage.service.ts
├── usuarios/
│   ├── ingreso.schema.ts
│   ├── perfiles.controller.ts
│   ├── usuario.schema.ts
│   ├── usuarios.controller.ts
│   ├── usuarios.listar-para-compartir.spec.ts
│   ├── usuarios.module.ts
│   ├── usuarios.service.spec.ts
│   ├── usuarios.service.ts
│   └── visita.schema.ts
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
├── compartidos/
│   ├── compartidos.css
│   ├── compartidos.html
│   └── compartidos.ts
├── core/
│   ├── auth-interceptor.ts
│   ├── autor.ts
│   ├── comentario.ts
│   ├── compartida.ts
│   ├── compartir-service.ts
│   ├── contador-sesion.ts
│   ├── guards.ts
│   ├── modal-service.ts
│   ├── perfil-publico.ts
│   ├── publicacion.ts
│   ├── sesion-service.ts
│   └── usuario.ts
├── dashboard/
│   ├── estadisticas/
│   │   ├── dashboard-estadisticas.css
│   │   ├── dashboard-estadisticas.html
│   │   ├── dashboard-estadisticas.ts
│   │   └── estadisticas-api.ts
│   ├── usuarios/
│   │   ├── dashboard-usuarios.css
│   │   ├── dashboard-usuarios.html
│   │   ├── dashboard-usuarios.ts
│   │   ├── usuario-alta.css
│   │   ├── usuario-alta.html
│   │   ├── usuario-alta.ts
│   │   └── usuario-api.ts
├── guardados/
│   ├── guardados.css
│   ├── guardados.html
│   └── guardados.ts
├── layout/
│   ├── layout.css
│   ├── layout.html
│   └── layout.ts
├── perfil/
│   ├── mi-perfil.css
│   ├── mi-perfil.html
│   ├── mi-perfil.ts
│   ├── perfil-otro-usuario.css
│   ├── perfil-otro-usuario.html
│   ├── perfil-otro-usuario.ts
│   └── perfiles-api.ts
├── publicaciones/
│   ├── comentarios/
│   │   ├── comentarios.css
│   │   ├── comentarios.html
│   │   └── comentarios.ts
│   ├── publicacion-card/
│   │   ├── publicacion-card.css
│   │   ├── publicacion-card.html
│   │   └── publicacion-card.ts
│   ├── publicacion-detalle/
│   │   ├── publicacion-detalle.css
│   │   ├── publicacion-detalle.html
│   │   └── publicacion-detalle.ts
│   ├── comentarios-api.ts
│   ├── publicaciones-api.ts
│   ├── publicaciones.css
│   ├── publicaciones.html
│   └── publicaciones.ts
├── shared/
│   ├── directivas/
│   │   ├── highlight.ts
│   │   ├── imagen-rota.ts
│   │   └── solo-admin.ts
│   ├── modal/
│   │   ├── modal.css
│   │   ├── modal.html
│   │   └── modal.ts
│   ├── modal-compartir/
│   │   ├── modal-compartir.css
│   │   ├── modal-compartir.html
│   │   └── modal-compartir.ts
│   └── pipes/
│   │   ├── etiqueta-perfil.ts
│   │   ├── fecha-relativa.ts
│   │   └── recortar.ts
├── app.config.ts
├── app.css
├── app.html
├── app.routes.ts
└── app.ts
```

(Cada componente tiene además sus archivos `.html` y `.css`.)

## Notas del Sprint #6

- **Guardados:** se guardan como una lista de ids dentro de cada publicación, igual que los "Me gusta". Las publicaciones anteriores al sprint no necesitaron migración: sin el campo se leen como lista vacía.
- **Compartidos:** se guardan en una colección propia, con un documento por acción, y no como un contador. Así se sabe quién compartió cada publicación y se cuentan las veces para el ordenamiento.
- **Reglas al compartir:** el usuario que comparte siempre sale del token. Se puede compartir una publicación propia, pero no con uno mismo (`400`). Si el destinatario no existe o está deshabilitado responde `404`, y compartir lo mismo con la misma persona dos veces responde `409`.
- **Publicaciones dadas de baja:** no aparecen en Compartidos, y guardar o compartir una publicación dada de baja responde `404`.
- **Quitar de guardados es un `POST`**, porque así lo pide la consigna.
- **Ordenamientos:** "más compartidas" se calcula contando los documentos de `compartidos` de cada publicación. La tarjeta muestra la cantidad de guardados, pero no la de compartidos.
- **Comportamiento en pantalla:** quitar de guardados desde Guardados saca la tarjeta de la lista, pero desde Compartidos no, porque esa lista es de lo que otros compartieron con el usuario.
- **Orden de rutas:** `GET /publicaciones/compartidas` se declara antes de `GET /publicaciones/:id`, para que "compartidas" no se interprete como un id.
- **Publicaciones nuevas automáticas (corrección):** el chequeo cada 25 segundos solo agrega arriba las publicaciones más recientes que la más reciente que ya se muestra. Antes, al eliminar una publicación, una más vieja que estaba fuera de la primera página podía aparecer arriba de todo.
- Todos los avisos y confirmaciones siguen usando modales; no se utiliza `alert()`.

## Notas del Sprint #5

- **Perfil público:** no muestra el correo ni la contraseña. Un usuario deshabilitado sigue teniendo perfil visible, porque la consigna no lo restringe.
- **Visitas:** "visitas a mi perfil" cuenta solo las de otras personas. Como el dashboard es solo para administradores, el gráfico muestra las visitas al perfil del administrador logueado (el backend toma el id del token, no de un parámetro).
- **Ingresos:** solo cuenta el login exitoso. El registro de una cuenta nueva no se considera un ingreso, aunque inicie sesión automáticamente.
- **Me gusta por día:** al quitar un "Me gusta" se borra de la publicación, por eso el gráfico cuenta los "Me gusta" vigentes. Los días se calculan en horario de Argentina (UTC-3) y el día `hasta` se incluye.
- **Scroll infinito:** si entran publicaciones nuevas mientras se navega, la lista no se repite porque se compara por `_id`. El chequeo de publicaciones nuevas se pausa con la pestaña oculta o con el orden por "Me gusta", para no reordenar la lista sola.
- Todos los avisos y confirmaciones siguen usando modales; no se utiliza `alert()`.

## Notas del Sprint #4

- **PWA:** el service worker solo se activa en la versión de producción (`npm run build`), no con `ng serve`. El manifest se llama "Mate" e incluye los iconos propios de la aplicación. En `ngsw-config.json` los archivos de la aplicación se precargan y las respuestas de la API se guardan con la estrategia `freshness` (primero la red y, si falla, la caché). Las peticiones `POST`, `PUT` y `DELETE` no se guardan en caché.
- **Baja lógica de publicaciones:** al dar de baja una publicación, esta y sus comentarios dejan de estar disponibles (la API responde `404`).
- **Usuarios deshabilitados:** no pueden iniciar sesión y son notificados con un modal. Si la contraseña es incorrecta, la respuesta sigue siendo `401` para no revelar el estado de la cuenta. Un usuario que ya tenía un token vigente puede seguir usando la aplicación hasta que ese token venza (15 minutos), ya que la consigna pide notificar al intentar el login.
- **Estadísticas:** los lapsos se calculan por día en horario de Argentina (UTC-3) y el día `hasta` se incluye. Los gráficos de comentarios muestran un punto por cada día que tuvo comentarios.
- Todos los avisos y confirmaciones de la aplicación usan modales; no se utiliza `alert()`.

## Autor y contexto académico

Trabajo práctico N.º 2 de Programación IV, UTN Facultad Regional Avellaneda, Tecnicatura Universitaria en Programación.

## Licencia

Este proyecto fue desarrollado con fines académicos.

