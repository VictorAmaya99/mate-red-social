/*
  Es el archivo de rutas del frontend. Define qué componente se muestra según la URL y quién puede entrar. Para el S3, lo clave es la ruta publicaciones/:id, que lleva al detalle de una publicación.

  Cómo llega el id al componente: con withComponentInputBinding() (en app.config.ts), el :id de la URL entra al componente como input, sin usar ActivatedRoute. Eso lo vas a ver en publicacion-detalle.ts.

  Dónde se usa:
  - Lo registra app.config.ts con provideRouter(routes).
  - Usa guards.ts, sesion-service.ts y layout.ts.

*/

import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { SesionService } from './core/sesion-service';
import { adminGuard, authGuard, guestGuard } from './core/guards';
import { Layout } from './layout/layout';

export const routes: Routes = [
  {
    path: '',
    component: Layout, //component: Layout con children: todas las rutas cuelgan del layout (menú y estructura común), que muestra la ruta hija en su <router-outlet>.
    children: [
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () => import('./auth/login/login').then((m) => m.Login),
      },
      {
        path: 'registro',
        canActivate: [guestGuard],
        loadComponent: () => import('./auth/registro/registro').then((m) => m.Registro),
      },
      {
        path: 'publicaciones',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./publicaciones/publicaciones').then((m) => m.Publicaciones),
      },
      {
        //path: 'publicaciones/:id': el :id es un parámetro dinámico. /publicaciones/abc123 y /publicaciones/xyz789 usan la misma ruta, y el id cambia según la publicación.
        path: 'publicaciones/:id',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./publicaciones/publicacion-detalle/publicacion-detalle').then(
            (m) => m.PublicacionDetalle,
          ),
      },
      {
        // Sprint 6: pantalla Guardados (las publicaciones que guardo el usuario logueado).
        path: 'guardados',
        canActivate: [authGuard],
        loadComponent: () => import('./guardados/guardados').then((m) => m.Guardados),
      },
      {
        // Sprint 6: pantalla Compartidos (las publicaciones que otros usuarios le compartieron al usuario logueado).
        path: 'compartidos',
        canActivate: [authGuard],
        loadComponent: () => import('./compartidos/compartidos').then((m) => m.Compartidos),
      },
      {
        path: 'perfil',
        canActivate: [authGuard],
        loadComponent: () => import('./perfil/mi-perfil').then((m) => m.MiPerfil),
      },
      {
        /* 
          Para ver el perfil de otro usuario:
          - usuarios/:id muestra el perfil de OTRO usuario (datos + ultimas 3 publicaciones).
          - Solo pide estar logueado (authGuard): no hace falta ser admin para ver perfiles ajenos.
          - El componente lee el :id de la URL y, si es el propio, redirige a /perfil.
        */
        path: 'usuarios/:id',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./perfil/perfil-otro-usuario').then((m) => m.PerfilOtroUsuario),
      },
      {
        // dashboard/usuarios y dashboard/estadisticas tienen canActivate: [adminGuard], que permite entrar solo al admin a estas paginas
        path: 'dashboard/usuarios',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./dashboard/usuarios/dashboard-usuarios').then((m) => m.DashboardUsuarios),
      },
      {
        path: 'dashboard/estadisticas',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./dashboard/estadisticas/dashboard-estadisticas').then(
            (m) => m.DashboardEstadisticas,
          ),
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: () => (inject(SesionService).logueado() ? 'publicaciones' : 'login'), //redirectTo: () => ... en la ruta vacía: función que usa inject(SesionService). Si hay sesión va a publicaciones, si no a login.
      },
    ],
  },
  { path: '**', redirectTo: 'login' }, //path: '**': comodín. Cualquier URL desconocida va a login.
];

/*
  canActivate: [authGuard]: antes de entrar, corre el guard. Sin sesión, redirige a /login. Es UX: la seguridad real está en el backend.

  loadComponent: () => import(...): carga perezosa (lazy loading). El componente PublicacionDetalle se descarga solo cuando alguien entra a esa ruta, no al abrir la app.


*/
