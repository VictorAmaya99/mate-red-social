/*
  es el componente de la pantalla de login. Valida el formulario, llama al backend, guarda el token y la sesión, y navega a publicaciones. Si algo falla, muestra un modal de error.

  Dónde se usa: 
  - Lo carga app.routes.ts con loadComponent en la ruta login, protegida con guestGuard.
  - Usa AuthApi, SesionService, ModalService y validaciones.ts.
  - Su template es login.html.

*/

import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, pattern, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { ModalService } from '../../core/modal-service';
import { SesionService } from '../../core/sesion-service';
import { AuthApi } from '../auth-api'; 
import { MENSAJE_PASSWORD, REGEX_PASSWORD } from '../validaciones';

@Component({
  selector: 'app-login',
  imports: [FormField, FormRoot, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly api = inject(AuthApi); // hace el POST de login.
  private readonly sesion = inject(SesionService); // guarda token y usuario.
  private readonly modal = inject(ModalService); // muestra los errores.
  private readonly router = inject(Router); // navega después del login.

  protected readonly enviando = signal(false);
  private readonly datos = signal({ identificador: '', password: '' }); //el modelo del formulario. Es el signal que el form lee y escribe.

  protected readonly f = form(
    this.datos,
    //Cada regla lleva su message, que se muestra en el template cuando el campo está touched().
    (campos) => {
      required(campos.identificador, { message: 'Ingresá tu correo o nombre de usuario' });
      required(campos.password, { message: 'Ingresá tu contraseña' });
      pattern(campos.password, REGEX_PASSWORD, { message: MENSAJE_PASSWORD });
    },
    {
      submission: {
        action: async () => {
          this.enviando.set(true); //para deshabilitar el botón.
          try {
            const respuesta = await this.api.login(this.datos()); //pide el login al backend.
            this.sesion.iniciar(respuesta.usuario, respuesta.access_token); // guarda el token y el usuario en localStorage.
            await this.router.navigate(['/publicaciones']); //redirige
            //Si falla, mostrarError. El finally apaga enviando.
          } catch (err) {
            await this.mostrarError(err);
          } finally {
            this.enviando.set(false);
          }
          return undefined;
        },
      },
    },
  );

  // Si al ingresar y falla te saltan estos mensajes
  private async mostrarError(err: unknown): Promise<void> {
    if (err instanceof HttpErrorResponse && err.status === 401) {
      await this.modal.error('No pudimos ingresarte', 'Las credenciales son inválidas. Revisá tus datos.');
    } 
    // Si es 403, muestra el modal con título "Cuenta deshabilitada" y el mensaje que mandó el servidor.
    else if (err instanceof HttpErrorResponse && err.status === 403) {
      const mensaje =
        typeof err.error?.message === 'string'
          ? err.error.message
          : 'Tu cuenta está deshabilitada. Contactá a un administrador.';
      await this.modal.error('Cuenta deshabilitada', mensaje);
    } else if (err instanceof HttpErrorResponse && err.status === 400) {
      await this.modal.error('Datos inválidos', 'Revisá los datos ingresados e intentá de nuevo.');
    } else {
      await this.modal.error(
        'No pudimos conectar con el servidor',
        'Intentá de nuevo en unos segundos. Si es el primer ingreso del día, el servidor puede tardar hasta 30 segundos en despertar.',
      );
    }
  }
}
