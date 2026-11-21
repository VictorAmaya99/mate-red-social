import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { SesionService } from './core/sesion-service';
import { adminGuard, authGuard, guestGuard } from './core/guards';
import { Layout } from './layout/layout';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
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
        path: 'publicaciones/:id',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./publicaciones/publicacion-detalle/publicacion-detalle').then(
            (m) => m.PublicacionDetalle,
          ),
      },
      {
        path: 'perfil',
        canActivate: [authGuard],
        loadComponent: () => import('./perfil/mi-perfil').then((m) => m.MiPerfil),
      },
      {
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
        redirectTo: () => (inject(SesionService).logueado() ? 'publicaciones' : 'login'),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
