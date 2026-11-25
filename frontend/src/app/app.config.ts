import { ApplicationConfig, provideBrowserGlobalErrorListeners, isDevMode } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { authInterceptor } from './core/auth-interceptor';
import { routes } from './app.routes';
import { provideServiceWorker } from '@angular/service-worker';

// ApplicationConfig: Tipo del objeto de configuración de la app. Su propiedad providers es la lista de servicios y funcionalidades globales.
export const appConfig: ApplicationConfig = {
  providers: [
    /*
      - provideBrowserGlobalErrorListeners()	Captura errores globales del navegador. Viene por defecto en el proyecto, no es del sprint.}
      - provideHttpClient(...)	Habilita HttpClient en toda la app. Sin esto, inject(HttpClient) fallaría.
      - withFetch()	Hace que HttpClient use la API fetch del navegador en vez de XMLHttpRequest.
      - withInterceptors([authInterceptor])	Registra el interceptor funcional. Desde acá corre en cada petición: agrega el Bearer y trata el 401.
      - provideRouter(routes, ...)	Habilita el router con las rutas de app.routes.ts.
      - withComponentInputBinding()	Hace que los parámetros de la URL (como :id) lleguen al componente como input. Por esto PublicacionDetalle recibe id = input.required<string>() sin usar ActivatedRoute.
    */
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    provideRouter(routes, withComponentInputBinding()), provideServiceWorker('ngsw-worker.js', {
            enabled: !isDevMode(),
            registrationStrategy: 'registerWhenStable:30000'
          }),
  ],
};
