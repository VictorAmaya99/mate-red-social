# Mate - Red Social

Aplicación web de red social desarrollada para la asignatura Programación IV de la Universidad Tecnológica Nacional, Facultad Regional Avellaneda (UTN FRA), Tecnicatura Universitaria en Programación. Esta rama corresponde al **Sprint #1** del Trabajo Práctico #2.

Mate es una red social donde los usuarios se registran, ingresan y gestionan su perfil. El frontend está construido con Angular 22 (componentes standalone, Signals y Signal Forms) y el backend con NestJS y MongoDB.

- **Alumno:** Victor Amaya Gomez (GitHub: [VictorAmaya99](https://github.com/VictorAmaya99))
- **URL de la aplicación:** https://mate-red-social.vercel.app
- **URL de la API:** https://mate-api-7qvy.onrender.com
- **Repositorio:** https://github.com/VictorAmaya99/VICTOR-AMAYA-TP2-PROG4-2026-C2

> **Aviso:** la API está en el plan gratuito de Render y se duerme tras 15 minutos sin tráfico. La primera petición después de ese tiempo (por ejemplo, el primer login) puede tardar hasta 60 segundos en responder. No es un error: el servidor está despertando.

## Índice

1. [Acceso para la corrección](#acceso-para-la-corrección)
2. [Objetivos](#objetivos)
3. [Funcionalidades del Sprint #1](#funcionalidades-del-sprint-1)
4. [Tecnologías](#tecnologías)
5. [Arquitectura](#arquitectura)
6. [Requisitos](#requisitos)
7. [Configuración](#configuración)
8. [Instalación y ejecución](#instalación-y-ejecución)
9. [Rutas de la aplicación](#rutas-de-la-aplicación)
10. [API REST](#api-rest)
11. [Modelo de datos](#modelo-de-datos)
12. [Estructura del proyecto](#estructura-del-proyecto)
13. [Sprints](#sprints)
14. [Autor y contexto académico](#autor-y-contexto-académico)

## Acceso para la corrección

Para probar la aplicación:

1. Entrar a `/registro` y completar el formulario (la imagen de perfil es opcional).
2. Entrar a `/login` con el correo o el nombre de usuario y la contraseña elegida.
3. Al ingresar, la aplicación lleva a Publicaciones. Desde "Mi Perfil" se ven todos los datos del usuario.

Para crear un usuario administrador, elegir el perfil "administrador" en el formulario de registro.

## Objetivos

- Construir una aplicación con dos proyectos separados: frontend en Angular y backend en NestJS.
- Implementar registro e inicio de sesión contra un servidor propio.
- Guardar las contraseñas encriptadas y las imágenes de perfil de forma apropiada (la URL en la base de datos).
- Aplicar validaciones de formulario en el frontend y en el backend con las mismas reglas.
- Devolver códigos de estado HTTP correctos en cada respuesta.
- Mantener un diseño uniforme y mostrar los mensajes con modales, sin `alert()`.

## Funcionalidades del Sprint #1

**Pantallas (frontend)**

- **Registro:** nombre, apellido, correo, nombre de usuario, contraseña, repetir contraseña, fecha de nacimiento, descripción breve, imagen de perfil (campo de archivo) y perfil (por defecto "usuario", modificable a "administrador").
- **Login:** acepta correo o nombre de usuario, y contraseña.
- **Publicaciones:** pantalla maquetada, todavía sin datos.
- **Mi Perfil:** muestra todos los datos del usuario y su foto (o sus iniciales si no cargó imagen).
- **Navegación libre** entre todas las pantallas, sin restricciones de acceso, como pide la consigna.
- **Favicon propio** y diseño uniforme y responsive.

**Validaciones**

- Contraseña: mínimo 8 caracteres, una mayúscula y un número (misma regla en frontend y backend).
- Correo con formato válido y repetición de contraseña coincidente.
- Imagen de perfil opcional, en formato JPG, PNG o WEBP, de hasta 2 MB.
- Mensajes de error claros, mostrados con un modal propio.

**Backend**

- Proyecto NestJS con los módulos Autenticación, Usuarios y Publicaciones.
- Registro: recibe todos los datos, los valida, encripta la contraseña con bcrypt, sube la imagen a Cloudinary y guarda la URL en la base de datos.
- Login: recibe correo o nombre de usuario y la contraseña sin encriptar, la verifica contra el hash guardado y devuelve los datos del usuario (sin la contraseña).

## Tecnologías

- Angular 22 (standalone, Signals, Signal Forms, lazy loading)
- Angular Router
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
- **core:** servicio de sesión (el usuario logueado se guarda en el navegador), servicio de modales y modelo de usuario.
- **layout:** estructura común de la aplicación con la barra de navegación.
- **shared:** componente de modal reutilizable.
- **Backend:** el módulo Autenticación expone `/auth`, el módulo Usuarios maneja el esquema y el acceso a la base, y el módulo de almacenamiento sube las imágenes a Cloudinary.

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

## Rutas de la aplicación

| Ruta | Vista | Acceso |
| --- | --- | --- |
| `/login` | Inicio de sesión | Libre |
| `/registro` | Registro de usuario | Libre |
| `/publicaciones` | Publicaciones (maquetada) | Libre |
| `/perfil` | Mi Perfil | Libre |

La ruta raíz lleva a Publicaciones si hay una sesión iniciada y a Login si no. Las rutas desconocidas redirigen a Login.

## API REST

| Método | Ruta | Descripción | Respuestas |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Registra un usuario (formulario con imagen opcional) | `201` creado, `400` datos inválidos, `409` correo o usuario ya existente |
| `POST` | `/auth/login` | Inicia sesión con correo o usuario y contraseña | `200` datos del usuario, `400` datos inválidos, `401` credenciales incorrectas |

## Modelo de datos

Colección `usuarios` en MongoDB:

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

Las imágenes no se guardan en la base: solo su URL.

## Estructura del proyecto

```
├── frontend/src/app/
│   ├── auth/
│   │   ├── login/login.ts
│   │   ├── registro/registro.ts
│   │   ├── auth-api.ts
│   │   └── validaciones.ts
│   ├── core/
│   │   ├── modal-service.ts
│   │   ├── sesion-service.ts
│   │   └── usuario.ts
│   ├── layout/layout.ts
│   ├── perfil/mi-perfil.ts
│   ├── publicaciones/publicaciones.ts
│   ├── shared/modal/modal.ts
│   ├── app.config.ts
│   ├── app.routes.ts
│   └── app.ts
└── backend/src/
    ├── autenticacion/
    │   ├── dto/
    │   │   ├── login.dto.ts
    │   │   └── register.dto.ts
    │   ├── autenticacion.controller.ts
    │   ├── autenticacion.module.ts
    │   └── autenticacion.service.ts
    ├── usuarios/
    │   ├── usuario.schema.ts
    │   ├── usuarios.module.ts
    │   └── usuarios.service.ts
    ├── storage/
    │   ├── storage.module.ts
    │   └── storage.service.ts
    ├── publicaciones/
    │   └── publicaciones.module.ts
    ├── app.module.ts
    └── main.ts
```

## Sprints

### Sprint #1 - Registro y Login (rama `rama-sprint-1`)

Proyectos Angular y NestJS creados, con las pantallas de Registro, Login, Publicaciones y Mi Perfil; navegación libre; favicon propio; formularios con validaciones; registro con contraseña encriptada e imagen en Cloudinary; login por correo o usuario; y deploy en Vercel y Render. El detalle está en [Funcionalidades del Sprint #1](#funcionalidades-del-sprint-1).

**Notas**
- El módulo Publicaciones del backend está creado pero todavía sin endpoints.
- La pantalla de Publicaciones está maquetada, sin datos.

### Sprint #2 - Publicaciones y me gusta
(pendiente)

### Sprint #3 - Comentarios y manejo de sesión
(pendiente)

### Sprint #4 - Administración, estadísticas y PWA
(pendiente)

### Sprint #5 - Recuperatorio
(pendiente)

## Autor y contexto académico

Trabajo práctico N.º 2 de Programación IV, UTN Facultad Regional Avellaneda, Tecnicatura Universitaria en Programación.

## Licencia

Este proyecto fue desarrollado con fines académicos.
