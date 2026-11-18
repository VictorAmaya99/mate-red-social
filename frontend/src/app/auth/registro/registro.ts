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
import { SesionService } from '../../core/sesion-service';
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
  templateUrl: './registro.html',
  styleUrl: './registro.css',
})
export class Registro {
  private readonly api = inject(AuthApi);
  private readonly modal = inject(ModalService);
  private readonly sesion = inject(SesionService);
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
            const respuesta = await this.api.registrar(this.datos(), this.archivo());
            this.sesion.iniciar(respuesta.usuario, respuesta.access_token);
            await this.modal.exito('¡Cuenta creada!', 'Tu cuenta quedó lista y ya iniciaste sesión.');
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
