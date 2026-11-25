/*
  es el componente raíz de la app. Antes de mostrar nada, valida contra el backend el token guardado en localStorage. Mientras valida, muestra el spinner (cargando() en true). Después deja pasar o manda al login.

  Dónde se usa: 
  - Es el componente raíz: lo arranca main.ts (bootstrap).
  - Su template es app.html (spinner, <router-outlet> y <app-modal />).
  - Usa AuthApi, SesionService, ContadorSesion y Modal.
*/

import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthApi } from './auth/auth-api';
import { ContadorSesion } from './core/contador-sesion';
import { SesionService } from './core/sesion-service';
import { Modal } from './shared/modal/modal';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Modal],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly cargando = signal(true); // Arranca en true: el app.html muestra el spinner mientras sea true.
  private readonly authApi = inject(AuthApi); // Llama de autorizar
  private readonly sesion = inject(SesionService); // token y sesion
  private readonly router = inject(Router); // navega
  protected readonly contador = inject(ContadorSesion); // lo pone en marcha

  // implements OnInit + ngOnInit: Se ejecuta una sola vez al arrancar la app. Acá está la validación.
  async ngOnInit(): Promise<void> {
    const token = this.sesion.token();

    // if (!token)	Si no hay token guardado: cerrar(), apaga el spinner y corta. No hace falta llamar al backend.
    if (!token) {
      this.sesion.cerrar();
      this.cargando.set(false);
      return;
    }

    try {
      const usuario = await this.authApi.autorizar(token); // POST /auth/autorizar con el token guardado.
      this.sesion.iniciar(usuario, token); // Si es válido, vuelve a guardar el usuario actualizado que devolvió el backend, con el mismo token.
    } catch (err) {
      // Solo un 401 invalida la sesión. Un fallo de red no debe desloguear.
      if (err instanceof HttpErrorResponse && err.status === 401) { //err.status === 401: Si el token es inválido o venció: cerrar() y router.navigate(['/login']).
        this.sesion.cerrar();
        await this.router.navigate(['/login']);
      }
      // finally	Siempre apaga el spinner, salga bien o mal.
    } finally {
      this.cargando.set(false);
    }
  }
}

/*
  Flujo completo: 
  - La app arranca con cargando = true (spinner).
  - Lee el token. Sin token → sesión cerrada, sin spinner.
  - Con token → pide autorizar.
  - Válido: actualiza el usuario en la sesión y deja pasar a la ruta que corresponda.
  - 401: cierra sesión y va a /login.
  - Otro error (red caída, servidor dormido): no hace nada. La sesión se mantiene.
  - finally: se apaga el spinner.

*/
