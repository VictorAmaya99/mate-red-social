import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  maxLength,
  pattern,
  required,
  validate,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { ModalService } from '../../core/modal-service';
import { AuthApi, DatosRegistro } from '../auth-api';
import { MENSAJE_PASSWORD, REGEX_PASSWORD } from '../validaciones';

const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES_IMAGEN = 2 * 1024 * 1024;

function hoyISO(): string {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

@Component({
  selector: 'app-registro',
  imports: [FormField, FormRoot, RouterLink],
  template: `
    <section class="pagina">
      <div class="card tarjeta">
        <h1 class="logo">mate</h1>
        <h2>Creá tu cuenta</h2>
        <p class="texto-suave subtitulo">Conectá, compartí, disfrutá</p>

        <form [formRoot]="f" novalidate>
          <div class="fila">
            <div class="campo" [class.invalido]="f.nombre().touched() && !f.nombre().valid()">
              <label for="nombre">Nombre</label>
              <input id="nombre" type="text" autocomplete="given-name" [formField]="f.nombre" />
              @if (f.nombre().touched() && !f.nombre().valid()) {
                @for (e of f.nombre().errors(); track e.kind) {
                  <span class="error">{{ e.message }}</span>
                }
              }
            </div>

            <div class="campo" [class.invalido]="f.apellido().touched() && !f.apellido().valid()">
              <label for="apellido">Apellido</label>
              <input id="apellido" type="text" autocomplete="family-name" [formField]="f.apellido" />
              @if (f.apellido().touched() && !f.apellido().valid()) {
                @for (e of f.apellido().errors(); track e.kind) {
                  <span class="error">{{ e.message }}</span>
                }
              }
            </div>
          </div>

          <div class="campo" [class.invalido]="f.correo().touched() && !f.correo().valid()">
            <label for="correo">Correo</label>
            <input
              id="correo"
              type="email"
              autocomplete="email"
              placeholder="ej: victor@mail.com"
              [formField]="f.correo"
            />
            @if (f.correo().touched() && !f.correo().valid()) {
              @for (e of f.correo().errors(); track e.kind) {
                <span class="error">{{ e.message }}</span>
              }
            }
          </div>

          <div
            class="campo"
            [class.invalido]="f.nombreUsuario().touched() && !f.nombreUsuario().valid()"
          >
            <label for="nombreUsuario">Nombre de usuario</label>
            <input
              id="nombreUsuario"
              type="text"
              autocomplete="username"
              [formField]="f.nombreUsuario"
            />
            @if (f.nombreUsuario().touched() && !f.nombreUsuario().valid()) {
              @for (e of f.nombreUsuario().errors(); track e.kind) {
                <span class="error">{{ e.message }}</span>
              }
            }
          </div>

          <div class="fila">
            <div class="campo" [class.invalido]="f.password().touched() && !f.password().valid()">
              <label for="password">Contraseña</label>
              <input
                id="password"
                type="password"
                autocomplete="new-password"
                placeholder="Mínimo 8 caracteres"
                [formField]="f.password"
              />
              @if (f.password().touched() && !f.password().valid()) {
                @for (e of f.password().errors(); track e.kind) {
                  <span class="error">{{ e.message }}</span>
                }
              }
            </div>

            <div
              class="campo"
              [class.invalido]="f.repetirPassword().touched() && !f.repetirPassword().valid()"
            >
              <label for="repetirPassword">Repetir contraseña</label>
              <input
                id="repetirPassword"
                type="password"
                autocomplete="new-password"
                [formField]="f.repetirPassword"
              />
              @if (f.repetirPassword().touched() && !f.repetirPassword().valid()) {
                @for (e of f.repetirPassword().errors(); track e.kind) {
                  <span class="error">{{ e.message }}</span>
                }
              }
            </div>
          </div>

          <div
            class="campo"
            [class.invalido]="f.fechaNacimiento().touched() && !f.fechaNacimiento().valid()"
          >
            <label for="fechaNacimiento">Fecha de nacimiento</label>
            <input
              id="fechaNacimiento"
              type="date"
              autocomplete="bday"
              [formField]="f.fechaNacimiento"
            />
            @if (f.fechaNacimiento().touched() && !f.fechaNacimiento().valid()) {
              @for (e of f.fechaNacimiento().errors(); track e.kind) {
                <span class="error">{{ e.message }}</span>
              }
            }
          </div>

          <div class="campo" [class.invalido]="f.descripcion().touched() && !f.descripcion().valid()">
            <label for="descripcion">Descripción breve</label>
            <textarea
              id="descripcion"
              rows="3"
              placeholder="Contanos algo sobre vos"
              [formField]="f.descripcion"
            ></textarea>
            <span class="texto-suave contador">{{ datos().descripcion.length }}/200</span>
            @if (f.descripcion().touched() && !f.descripcion().valid()) {
              @for (e of f.descripcion().errors(); track e.kind) {
                <span class="error">{{ e.message }}</span>
              }
            }
          </div>

          <div class="campo" [class.invalido]="errorArchivo() !== null">
            <label for="imagenPerfil">Imagen de perfil (opcional)</label>
            <input
              id="imagenPerfil"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              (change)="alElegirArchivo($event)"
            />
            @if (errorArchivo()) {
              <span class="error">{{ errorArchivo() }}</span>
            } @else if (archivo()) {
              <span class="texto-suave contador">Seleccionada: {{ archivo()!.name }}</span>
            }
          </div>

          <div class="campo">
            <label for="perfil">Perfil</label>
            <select id="perfil" [formField]="f.perfil">
              <option value="usuario">Usuario</option>
              <option value="administrador">Administrador</option>
            </select>
          </div>

          <button class="btn btn-primario btn-bloque" type="submit" [disabled]="enviando()">
            {{ enviando() ? 'Creando cuenta...' : 'Registrarme' }}
          </button>
        </form>

        <p class="texto-centro pie">
          ¿Ya tenés cuenta? <a routerLink="/login">Ingresá</a>
        </p>
      </div>
    </section>
  `,
  styles: `
    .pagina { display: flex; justify-content: center; padding: var(--esp-6) 0; }
    .tarjeta { width: 100%; max-width: 34rem; padding: var(--esp-6) var(--esp-5); }
    .logo {
      font-size: var(--texto-2xl);
      letter-spacing: -1px;
      text-align: center;
      color: var(--color-primario);
    }
    h2 { margin-top: var(--esp-3); font-size: var(--texto-lg); text-align: center; }
    .subtitulo { margin: var(--esp-1) 0 var(--esp-5); text-align: center; }
    .fila { display: grid; grid-template-columns: 1fr 1fr; gap: var(--esp-3); }
    .contador { font-size: var(--texto-xs); }
    .pie { margin-top: var(--esp-5); font-size: var(--texto-sm); }
    @media (max-width: 720px) {
      .fila { grid-template-columns: 1fr; gap: 0; }
    }
  `,
})
export class Registro {
  private readonly api = inject(AuthApi);
  private readonly modal = inject(ModalService);
  private readonly router = inject(Router);

  protected readonly enviando = signal(false);
  protected readonly archivo = signal<File | null>(null);
  protected readonly errorArchivo = signal<string | null>(null);

  protected readonly datos = signal<DatosRegistro>({
    nombre: '',
    apellido: '',
    correo: '',
    nombreUsuario: '',
    password: '',
    repetirPassword: '',
    fechaNacimiento: '',
    descripcion: '',
    perfil: 'usuario',
  });

  protected readonly f = form(
    this.datos,
    (campos) => {
      required(campos.nombre, { message: 'El nombre es obligatorio' });
      required(campos.apellido, { message: 'El apellido es obligatorio' });

      required(campos.correo, { message: 'El correo es obligatorio' });
      email(campos.correo, { message: 'El correo no es válido' });

      required(campos.nombreUsuario, { message: 'El nombre de usuario es obligatorio' });

      required(campos.password, { message: 'La contraseña es obligatoria' });
      pattern(campos.password, REGEX_PASSWORD, { message: MENSAJE_PASSWORD });

      required(campos.repetirPassword, { message: 'Debés repetir la contraseña' });
      validate(campos.repetirPassword, ({ valueOf }) =>
        valueOf(campos.repetirPassword) !== valueOf(campos.password)
          ? { kind: 'noCoincide', message: 'Las contraseñas no coinciden' }
          : null,
      );

      required(campos.fechaNacimiento, { message: 'La fecha de nacimiento es obligatoria' });
      validate(campos.fechaNacimiento, ({ valueOf }) =>
        valueOf(campos.fechaNacimiento) > hoyISO()
          ? { kind: 'fechaFutura', message: 'La fecha no puede ser futura' }
          : null,
      );

      required(campos.descripcion, { message: 'La descripción es obligatoria' });
      maxLength(campos.descripcion, 200, { message: 'La descripción admite hasta 200 caracteres' });
    },
    {
      submission: {
        action: async () => {
          if (this.errorArchivo()) {
            await this.modal.error('Imagen no válida', this.errorArchivo()!);
            return undefined;
          }
          this.enviando.set(true);
          try {
            await this.api.registrar(this.datos(), this.archivo());
            await this.modal.exito('¡Cuenta creada!', 'Ya podés ingresar con tus datos.');
            await this.router.navigate(['/login']);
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

  protected alElegirArchivo(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const elegido = input.files?.[0] ?? null;
    if (!elegido) {
      this.archivo.set(null);
      this.errorArchivo.set(null);
      return;
    }
    if (!TIPOS_IMAGEN.includes(elegido.type)) {
      this.archivo.set(null);
      this.errorArchivo.set('La imagen debe ser JPG, PNG o WEBP');
    } else if (elegido.size > MAX_BYTES_IMAGEN) {
      this.archivo.set(null);
      this.errorArchivo.set('La imagen no puede superar los 2 MB');
    } else {
      this.archivo.set(elegido);
      this.errorArchivo.set(null);
    }
  }

  private async mostrarError(err: unknown): Promise<void> {
    if (err instanceof HttpErrorResponse && (err.status === 409 || err.status === 400)) {
      const detalle = err.error?.message;
      const texto = Array.isArray(detalle)
        ? detalle.join('. ')
        : (detalle ?? 'Revisá los datos ingresados e intentá de nuevo.');
      const titulo = err.status === 409 ? 'Datos ya registrados' : 'Datos inválidos';
      await this.modal.error(titulo, texto);
    } else {
      await this.modal.error(
        'No pudimos conectar con el servidor',
        'Intentá de nuevo en unos segundos. Si es el primer ingreso del día, el servidor puede tardar hasta 30 segundos en despertar.',
      );
    }
  }
}
