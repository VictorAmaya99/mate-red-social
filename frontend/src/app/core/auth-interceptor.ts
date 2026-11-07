import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { SesionService } from './sesion-service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  const token = sesion.token();

  const requestAutenticada = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  return next(requestAutenticada).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        sesion.cerrar();
        void router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
