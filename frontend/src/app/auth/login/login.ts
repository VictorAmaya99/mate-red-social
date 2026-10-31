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
  template: `
    <section class="pagina">
      <div class="card tarjeta">
        <h1 class="logo">mate</h1>
        <h2>Ingresá a tu cuenta</h2>
        <p class="texto-suave subtitulo">Conectá, compartí, disfrutá</p>

        <form [formRoot]="f" novalidate>
          <div class="campo" [class.invalido]="f.identificador().touched() && !f.identificador().valid()">
            <label for="identificador">Correo o nombre de usuario</label>
            <input
              id="identificador"
              type="text"
              autocomplete="username"
              placeholder="ej: victor@mail.com"
              [formField]="f.identificador"
            />
            @if (f.identificador().touched() && !f.identificador().valid()) {
              @for (e of f.identificador().errors(); track e.kind) {
                <span class="error">{{ e.message }}</span>
              }
            }
          </div>

          <div class="campo" [class.invalido]="f.password().touched() && !f.password().valid()">
            <label for="password">Contraseña</label>
            <input
              id="password"
              type="password"
              autocomplete="current-password"
              placeholder="Mínimo 8 caracteres"
              [formField]="f.password"
            />
            @if (f.password().touched() && !f.password().valid()) {
              @for (e of f.password().errors(); track e.kind) {
                <span class="error">{{ e.message }}</span>
              }
            }
          </div>

          <button class="btn btn-primario btn-bloque" type="submit" [disabled]="enviando()">
            {{ enviando() ? 'Ingresando...' : 'Ingresar' }}
          </button>
        </form>

        <p class="texto-centro pie">
          ¿No tenés cuenta? <a routerLink="/registro">Registrate</a>
        </p>
      </div>
    </section>
  `,
  styles: `
    .pagina { display: flex; justify-content: center; padding: var(--esp-6) 0; }
    .tarjeta { width: 100%; max-width: 26rem; padding: var(--esp-6) var(--esp-5); }
    .logo {
      font-size: var(--texto-2xl);
      letter-spacing: -1px;
      text-align: center;
      color: var(--color-primario);
    }
    h2 { margin-top: var(--esp-3); font-size: var(--texto-lg); text-align: center; }
    .subtitulo { margin: var(--esp-1) 0 var(--esp-5); text-align: center; }
    .pie { margin-top: var(--esp-5); font-size: var(--texto-sm); }
  `,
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
            const usuario = await this.api.login(this.datos());
            this.sesion.iniciar(usuario);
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
