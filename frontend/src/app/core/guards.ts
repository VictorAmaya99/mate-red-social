/*
  son los dos guards funcionales de rutas. Deciden si se puede entrar a una ruta según haya o no sesión. Si no se puede, devuelven una redirección en vez de true.

  Dónde se usa:
  - app.routes.ts los pone en canActivate de cada ruta: guestGuard en login y registro, authGuard en las demás.
  - Usan SesionService.
*/

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router'; 
import { SesionService } from './sesion-service';

/*
  authGuard: protege las rutas privadas (publicaciones, publicaciones/:id, perfil).
  Con sesión → true, deja pasar.
  Sin sesión → UrlTree hacia /login.
*/
export const authGuard: CanActivateFn = () => {
  const sesion = inject(SesionService); // Dentro del guard se usa inject() para obtener el servicio, sin constructor.
  const router = inject(Router); // Necesario para crear el UrlTree.
  /*
    sesion.logueado()	El computed de SesionService: true si hay usuario y token.

    router.createUrlTree(['/login'])	Crea la redirección a /login.
  */
  return sesion.logueado() ? true : router.createUrlTree(['/login']);
};

/*
  guestGuard: protege login y registro, que son solo para quien no tiene sesión.
  Sin sesión → true.
  Con sesión → UrlTree hacia /publicaciones. Así alguien logueado no vuelve al login.
*/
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
