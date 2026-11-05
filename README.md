# Mate - Red Social (TP2 Programación IV)

**Alumno:** Victor Amaya Gomez
**GitHub:** VictorAmaya99
**Materia:** Programación IV - UTN Avellaneda, Tecnicatura Universitaria en Programación

Mate es una red social donde los usuarios se registran, ingresan, publican mensajes con imagen opcional y reaccionan con "Me gusta". Está desarrollada en dos proyectos separados: un frontend en Angular y un backend en NestJS con base de datos MongoDB.

## Deploy

- **Aplicación (frontend):** https://mate-red-social.vercel.app
- **API (backend):** https://mate-api-7qvy.onrender.com

> **Aviso:** la API está en el plan gratuito de Render y se duerme tras 15 minutos sin tráfico. La primera petición después de ese tiempo puede tardar hasta 30 segundos en responder. No es un error: el servidor está despertando.

## Tecnologías

- **Frontend:** Angular 22 (standalone, signals, Signal Forms), desplegado en Vercel.
- **Backend:** NestJS, desplegado en Render.
- **Base de datos:** MongoDB Atlas (Mongoose).
- **Imágenes de perfil:** Cloudinary (en la base solo se guarda la URL).
- **Seguridad:** contraseñas encriptadas con bcrypt, validación de datos con `ValidationPipe` y cabeceras con helmet.

## Estructura del repositorio

- `/frontend`: aplicación Angular.
- `/backend`: API NestJS (módulos Autenticación, Usuarios, Publicaciones y Storage).

## Sprints

### Sprint #1 - Registro y Login (rama `rama-sprint-1`)

**Frontend**
- Proyecto Angular con diseño propio y uniforme, favicon propio y modal propio (sin `alert()`).
- Pantallas: Registro, Login, Publicaciones y Mi Perfil, con navegación libre entre ellas.
- Login con validaciones: correo o nombre de usuario, y contraseña de mínimo 8 caracteres, una mayúscula y un número.
- Registro con nombre, apellido, correo, nombre de usuario, contraseña, repetir contraseña, fecha de nacimiento, descripción breve, imagen de perfil y perfil (por defecto "usuario", modificable a "administrador").
- Mi Perfil muestra los datos del usuario y su foto.

**Backend**
- Proyecto NestJS con los módulos Publicaciones, Autenticación y Usuarios.
- `POST /auth/register`: valida, encripta la contraseña, sube la imagen a Cloudinary y guarda al usuario.
- `POST /auth/login`: acepta correo o nombre de usuario, verifica la contraseña encriptada y devuelve los datos del usuario (sin la contraseña).
- Códigos de estado: 201 al registrar, 200 al ingresar, 400 por datos inválidos, 401 por credenciales incorrectas y 409 por correo o usuario duplicado.

**Notas**
- La imagen de perfil es opcional en el registro. Si no se sube, se muestra un avatar con las iniciales.
- En el Sprint #1 la navegación no tiene restricciones de acceso, como pide la consigna.

### Sprint #2 - Publicaciones y me gusta (rama `rama-sprint-2`)

Incluye todo lo del Sprint #1.

**Frontend**
- **Publicaciones:** formulario para crear una publicación (título, mensaje y URL de imagen opcional) y listado de publicaciones.
- Orden por fecha (por defecto) o por cantidad de me gusta.
- Paginación con cantidad limitada: se cargan de a 10 publicaciones.
- Cada publicación se muestra con un componente propio (`app-publicacion-card`).
- Dar y quitar "Me gusta", con contador visible.
- Eliminar publicaciones: cada usuario puede eliminar las suyas y el administrador puede eliminar cualquiera.
- **Mi Perfil:** todos los datos del usuario, su foto y sus últimas 3 publicaciones.

**Backend (módulo Publicaciones)**
- `POST /publicaciones`: alta de publicación con título, mensaje y URL de imagen (opcional). Responde 201.
- `GET /publicaciones`: lista las publicaciones activas. Parámetros: `orden` (`fecha` o `likes`), `usuarioId` (filtra por usuario), `offset` y `limit` (paginación). Devuelve `items`, `total`, `limit` y `offset`.
- `GET /publicaciones/:id`: devuelve una publicación activa.
- `DELETE /publicaciones/:id`: baja lógica (`activo: false` y fecha de eliminación). Solo la puede realizar el creador o un administrador; en otro caso responde 403.
- `POST /publicaciones/:id/like`: da me gusta. Un usuario solo puede dar un me gusta por publicación; si ya lo había dado responde 409.
- `DELETE /publicaciones/:id/like`: quita el me gusta, solo si el usuario lo había dado; en otro caso responde 404.
- Códigos de estado: 201 al crear, 200 en consultas y bajas, 400 por datos inválidos, 403 sin permiso, 404 si no existe y 409 por me gusta repetido.

**Notas**
- Los comentarios que se muestran en las últimas 3 publicaciones de Mi Perfil son datos de ejemplo, definidos de acuerdo con el docente para cumplir la consigna del Sprint #2 sin adelantar el módulo de comentarios. Los comentarios reales se implementan en el Sprint #3.
- El permiso del administrador para eliminar cualquier publicación también está acordado con el docente.
- En este sprint el usuario que realiza cada acción se identifica con los datos de la sesión del frontend. La autenticación con token se incorpora en el Sprint #3.

### Sprint #3 - Comentarios y manejo de sesión (JWT)
(pendiente)

### Sprint #4 - Administración, estadísticas y PWA
(pendiente)

### Sprint #5 - Recuperatorio
(pendiente)

### Sprint #6 - Final
(pendiente)