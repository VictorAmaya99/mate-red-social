import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ModalService } from './modal-service';
import { SesionService } from './sesion-service';

// Rutas donde un 401 significa "credenciales incorrectas", no "sesión vencida".
const RUTAS_PUBLICAS = ['/auth/login', '/auth/register'];

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  const modal = inject(ModalService);
  const token = sesion.token();

  const requestAutenticada = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  return next(requestAutenticada).pipe(
    catchError((error: unknown) => {
      const esPublica = RUTAS_PUBLICAS.some((ruta) => request.url.includes(ruta));

      if (error instanceof HttpErrorResponse && error.status === 401 && !esPublica && token) {
        sesion.cerrar();
        void router.navigate(['/login']);
        void modal.error(
          'Tu sesión expiró',
          'Por seguridad cerramos tu sesión. Volvé a ingresar para continuar.',
        );
      }
      return throwError(() => error);
    }),
  );
};
