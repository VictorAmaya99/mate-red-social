/*
  s el interceptor HTTP. Se ejecuta en cada petición que hace HttpClient: antes de enviarla le agrega el token, y si la respuesta es un 401 cierra la sesión y manda al login. Es el "único punto" que pide la teoría.
*/

import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ModalService } from './modal-service';
import { SesionService } from './sesion-service';

// Rutas donde un 401 significa "credenciales incorrectas", no "sesión vencida".
const RUTAS_PUBLICAS = ['/auth/login', '/auth/register'];

// HttpInterceptorFn	Tipo de un interceptor funcional: una función (request, next) que Angular ejecuta con cada petición.
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const sesion = inject(SesionService); //token y cerrar sesión
  const router = inject(Router); //navegar
  const modal = inject(ModalService); // avisar
  const token = sesion.token();

  const requestAutenticada = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) // Las peticiones son inmutables, por eso se clona con el header Authorization: Bearer <token> agregado.
    : request; // Si hay token, manda la copia con Bearer. Si no, la petición original.

    /*
      next(requestAutenticada)	Pasa la petición al siguiente eslabón, que la envía al backend.

      .pipe(catchError(...))	Intercepta la respuesta si vino con error.            
    */
  return next(requestAutenticada).pipe(
    catchError((error: unknown) => {
      const esPublica = RUTAS_PUBLICAS.some((ruta) => request.url.includes(ruta));

      // error.status === 401 && !esPublica && token: Condición para tratar el 401 como sesión vencida (las tres tienen que cumplirse).
      if (error instanceof HttpErrorResponse && error.status === 401 && !esPublica && token) {
        // sesion.cerrar() + router.navigate(['/login']) + modal.error(...):	Limpia la sesión, redirige y avisa "Tu sesión expiró".
        sesion.cerrar();
        void router.navigate(['/login']);
        void modal.error(
          'Tu sesión expiró',
          'Por seguridad cerramos tu sesión. Volvé a ingresar para continuar.',
        );
      }
      // throwError(() => error)	Vuelve a lanzar el error para que el componente que hizo la petición también lo reciba.
      return throwError(() => error);
    }),
  );
};
