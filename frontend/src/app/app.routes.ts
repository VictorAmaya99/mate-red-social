import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { SesionService } from './core/sesion-service';
import { Layout } from './layout/layout';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      { path: 'login', loadComponent: () => import('./auth/login/login').then((m) => m.Login) },
      {
        path: 'registro',
        loadComponent: () => import('./auth/registro/registro').then((m) => m.Registro),
      },
      {
        path: 'publicaciones',
        loadComponent: () =>
          import('./publicaciones/publicaciones').then((m) => m.Publicaciones),
      },
      {
        path: 'perfil',
        loadComponent: () => import('./perfil/mi-perfil').then((m) => m.MiPerfil),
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
