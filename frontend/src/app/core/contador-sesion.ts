/*
  es el servicio que controla el contador de sesión. Lee cuándo vence el token y programa dos temporizadores: uno que a los 5 minutos restantes abre un modal para extender la sesión, y otro que cierra la sesión cuando el token vence. Si el usuario acepta, pide un token nuevo con refrescar.

  Dónde se usa:
  - Se pone en marcha desde app.ts, que lo inyecta (contador = inject(ContadorSesion)). Al crearse el servicio, corre el constructor y el effect.
  - Usa SesionService, AuthApi, ModalService y Router.

 */

import { Injectable, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthApi } from '../auth/auth-api';
import { ModalService } from './modal-service';
import { SesionService } from './sesion-service';

// Cuánto antes del vencimiento se avisa al usuario (token de 15 min -> aviso a los 10).
const AVISO_ANTES_MS = 5 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class ContadorSesion {
  private readonly sesion = inject(SesionService); // token y sesión
  private readonly api = inject(AuthApi); // refrescar
  private readonly modal = inject(ModalService); // modales
  private readonly router = inject(Router); // nevegar

  // temporizadorAviso y temporizadorCierre:	Guardan los ids de los dos setTimeout, para poder cancelarlos.
  private temporizadorAviso?: ReturnType<typeof setTimeout>;
  private temporizadorCierre?: ReturnType<typeof setTimeout>;

  constructor() {
    // Cada vez que cambia el token (login, refresco, cierre) se reprograman los avisos.
    effect(() => {
      const token = this.sesion.token();
      this.detener();
      if (token) this.programar(token); 
    });
  }

  // programar	Calcula cuánto falta y arma los temporizadores.
  private programar(token: string): void {
    const vencimiento = this.leerVencimiento(token);
    if (vencimiento === null) return;

    const restante = vencimiento - Date.now();
    if (restante <= 0) {
      void this.cerrarPorVencimiento();
      return;
    }

    this.temporizadorAviso = setTimeout(
      () => void this.avisar(),
      Math.max(0, restante - AVISO_ANTES_MS),
    );
    this.temporizadorCierre = setTimeout(() => void this.cerrarPorVencimiento(), restante);
  }

  //  detener:	Cancela ambos temporizadores con clearTimeout.
  private detener(): void {
    clearTimeout(this.temporizadorAviso);
    clearTimeout(this.temporizadorCierre);
  }

  // avisar:	Abre el modal de confirmación.
  private async avisar(): Promise<void> {
    const extender = await this.modal.confirmar(
      'Tu sesión está por vencer',
      'Te quedan 5 minutos. ¿Querés extender la sesión?',
      'Extender sesión',
      'Ahora no',
    );
    if (!extender) return;

    const token = this.sesion.token();
    const usuario = this.sesion.usuario();
    if (!token || !usuario) return;

    try {
      const { access_token } = await this.api.refrescar(token);
      this.sesion.iniciar(usuario, access_token);
    } catch {
      // Un 401 ya lo maneja el interceptor; cualquier otro error se avisa acá.
      if (this.sesion.logueado()) {
        await this.modal.error('No pudimos extender la sesión', 'Intentá de nuevo en unos segundos.');
      }
    }
  }

  // cerrarPorVencimiento:	Cierra la sesión, va a /login y avisa.
  private async cerrarPorVencimiento(): Promise<void> {
    this.detener();
    this.sesion.cerrar();
    await this.router.navigate(['/login']);
    await this.modal.error('Tu sesión expiró', 'Por seguridad cerramos tu sesión. Volvé a ingresar para continuar.');
  }

  // El payload del JWT es legible (no está encriptado); de ahí sale "exp" en segundos. leerVencimiento	Saca exp del payload del JWT.
  private leerVencimiento(token: string): number | null {
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const { exp } = JSON.parse(atob(payload)) as { exp?: number };
      return typeof exp === 'number' ? exp * 1000 : null;
    } catch {
      return null;
    }
  }
}
