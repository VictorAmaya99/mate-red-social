# Mate - Red Social (TP2 Programación IV)

**Alumno:** Victor Amaya Gomez
**GitHub:** VictorAmaya99
**Materia:** Programación IV - UTN Avellaneda, Tecnicatura Universitaria en Programación

## Deploy

- **Aplicación (frontend):** https://mate-red-social.vercel.app
- **API (backend):** https://mate-api-7qvy.onrender.com

> **Aviso:** la API está en el plan gratuito de Render y se duerme tras 15 minutos sin tráfico. La primera petición después de ese tiempo puede tardar hasta 30 segundos en responder. No es un error: el servidor está despertando.

## Tecnologías

- **Frontend:** Angular 22 (standalone, signals, Signal Forms), desplegado en Vercel.
- **Backend:** NestJS, desplegado en Render.
- **Base de datos:** MongoDB Atlas (Mongoose).
- **Imágenes:** Cloudinary (en la base solo se guarda la URL).
- **Seguridad:** contraseñas encriptadas con bcrypt.

## Estructura del repositorio

- `/frontend`: aplicación Angular.
- `/backend`: API NestJS.

## Sprints

### Sprint #1 - Registro y Login (rama `rama-sprint-1`)

**Frontend**
- Proyecto Angular con diseño propio y uniforme, favicon propio y modal propio (sin `alert()`).
- Pantallas: Registro, Login, Publicaciones y Mi Perfil, con navegación libre entre ellas.
- Login con validaciones: correo o nombre de usuario, y contraseña de mínimo 8 caracteres, una mayúscula y un número.
- Registro con nombre, apellido, correo, nombre de usuario, contraseña, repetir contraseña, fecha de nacimiento, descripción breve, imagen de perfil y perfil (por defecto "usuario", modificable a "administrador").
- Mi Perfil muestra los datos del usuario y su foto.
- Publicaciones: pantalla maquetada, sin datos todavía.

**Backend**
- Proyecto NestJS con los módulos Publicaciones, Autenticación y Usuarios.
- `POST /auth/register`: valida, encripta la contraseña, sube la imagen a Cloudinary y guarda al usuario.
- `POST /auth/login`: acepta correo o nombre de usuario, verifica la contraseña encriptada y devuelve los datos del usuario (sin la contraseña).
- Códigos de estado correctos: 201 al registrar, 200 al ingresar, 400 por datos inválidos, 401 por credenciales incorrectas y 409 por correo o usuario duplicado.

**Notas**
- La imagen de perfil es opcional en el registro. Si no se sube, se muestra un avatar con las iniciales.
- En el Sprint #1 la navegación no tiene restricciones de acceso, como pide la consigna.

### Sprint #2 - Publicaciones y me gusta
(pendiente)

### Sprint #3 - Comentarios y manejo de sesión (JWT)
(pendiente)

### Sprint #4 - Administración, estadísticas y PWA
(pendiente)

### Sprint #5 - Recuperatorio
(pendiente)
