import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from './sesion-service';

// Solo entra quien tiene sesión; si no, va al login.
export const authGuard: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  return sesion.logueado() ? true : router.createUrlTree(['/login']);
};

// Login y registro solo para quien NO tiene sesión; si la tiene, va a publicaciones.
export const guestGuard: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  return sesion.logueado() ? router.createUrlTree(['/publicaciones']) : true;
};

// Solo entra un administrador con sesión; un usuario común vuelve a publicaciones.
export const adminGuard: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  if (!sesion.logueado()) return router.createUrlTree(['/login']);
  return sesion.esAdmin() ? true : router.createUrlTree(['/publicaciones']);
};
