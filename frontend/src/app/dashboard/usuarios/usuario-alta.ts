/*
  Componente que se usa para al dashboard que se muestra cuando tocás "Nuevo usuarios". Tiene el mismo formato y validaciones que el formulario registrar usuario, con la diferencia que tiene dos radio buttons que tiene como elegidor por defecto el perfil "Usuario".
*/

import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, output, signal } from '@angular/core';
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
import { DatosRegistro } from '../../auth/auth-api';
import { MENSAJE_PASSWORD, REGEX_PASSWORD } from '../../auth/validaciones';
import { ModalService } from '../../core/modal-service';
import { UsuariosApi } from './usuarios-api';

const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES_IMAGEN = 2 * 1024 * 1024;

function hoyISO(): string {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

@Component({
  selector: 'app-usuario-alta',
  imports: [FormField, FormRoot],
  templateUrl: './usuario-alta.html',
  styleUrl: './usuario-alta.css',
})
export class UsuarioAlta {
  private readonly api = inject(UsuariosApi);
  private readonly modal = inject(ModalService);

  readonly creado = output<void>();
  readonly cancelar = output<void>();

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
            const nuevo = await this.api.crear(this.datos(), this.archivo());
            await this.modal.exito(
              'Usuario creado',
              `Se creó a ${nuevo.nombre} ${nuevo.apellido} (${nuevo.nombreUsuario}) con perfil ${nuevo.perfil}.`,
            );
            this.creado.emit();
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
    // El 401 lo maneja el interceptor (cierra sesión y avisa).
    if (err instanceof HttpErrorResponse && err.status === 401) return;

    if (err instanceof HttpErrorResponse && (err.status === 409 || err.status === 400)) {
      const detalle = err.error?.message;
      const texto = Array.isArray(detalle)
        ? detalle.join('. ')
        : (detalle ?? 'Revisá los datos ingresados e intentá de nuevo.');
      const titulo = err.status === 409 ? 'Datos ya registrados' : 'Datos inválidos';
      await this.modal.error(titulo, texto);
    } else if (err instanceof HttpErrorResponse && err.status === 403) {
      await this.modal.error('Acción no permitida', 'Solo un administrador puede crear usuarios.');
    } else {
      await this.modal.error(
        'No pudimos conectar con el servidor',
        'Intentá de nuevo en unos segundos.',
      );
    }
  }
}
