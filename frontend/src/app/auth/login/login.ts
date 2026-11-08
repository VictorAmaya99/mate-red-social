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
  private readonly api = inject(AuthApi);
  private readonly sesion = inject(SesionService);
  private readonly modal = inject(ModalService);
  private readonly router = inject(Router);

  protected readonly enviando = signal(false);
  private readonly datos = signal({ identificador: '', password: '' });

  protected readonly f = form(
    this.datos,
    (campos) => {
      required(campos.identificador, { message: 'Ingresá tu correo o nombre de usuario' });
      required(campos.password, { message: 'Ingresá tu contraseña' });
      pattern(campos.password, REGEX_PASSWORD, { message: MENSAJE_PASSWORD });
    },
    {
      submission: {
        action: async () => {
          this.enviando.set(true);
          try {
            const respuesta = await this.api.login(this.datos());
            this.sesion.iniciar(respuesta.usuario, respuesta.access_token);
            await this.router.navigate(['/publicaciones']);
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

  private async mostrarError(err: unknown): Promise<void> {
    if (err instanceof HttpErrorResponse && err.status === 401) {
      await this.modal.error('No pudimos ingresarte', 'Las credenciales son inválidas. Revisá tus datos.');
    } else if (err instanceof HttpErrorResponse && err.status === 403) {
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
