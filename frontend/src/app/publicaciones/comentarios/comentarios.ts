import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, pattern, required } from '@angular/forms/signals';
import { Comentario } from '../../core/comentario';
import { ModalService } from '../../core/modal-service';
import { ComentariosApi } from '../comentarios-api';

const POR_PAGINA = 10;
const MAX_MENSAJE = 500;

@Component({
  selector: 'app-comentarios',
  imports: [FormField, FormRoot],
  templateUrl: './comentarios.html',
  styleUrl: './comentarios.css',
})
export class Comentarios {
  private readonly api = inject(ComentariosApi);
  private readonly modal = inject(ModalService);

  readonly publicacionId = input.required<string>();

  protected readonly items = signal<Comentario[]>([]);
  protected readonly total = signal(0);
  protected readonly cargando = signal(true);
  protected readonly cargandoMas = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly enviando = signal(false);

  protected readonly maxMensaje = MAX_MENSAJE;
  protected readonly hayMas = computed(() => this.items().length < this.total());

  private readonly datos = signal({ mensaje: '' });
  protected readonly cantidadCaracteres = computed(() => this.datos().mensaje.length);

  protected readonly f = form(
    this.datos,
    (campos) => {
      required(campos.mensaje, { message: 'Escribí un comentario' });
      pattern(campos.mensaje, /\S/, { message: 'El comentario no puede tener solo espacios' });
      maxLength(campos.mensaje, MAX_MENSAJE, {
        message: `El comentario puede tener hasta ${MAX_MENSAJE} caracteres`,
      });
    },
    {
      submission: {
        action: async () => {
          this.enviando.set(true);
          try {
            const nuevo = await this.api.crear(this.publicacionId(), this.datos().mensaje.trim());
            // El más reciente va primero.
            this.items.update((lista) => [nuevo, ...lista]);
            this.total.update((t) => t + 1);
            this.f().reset();
            this.datos.set({ mensaje: '' });
          } catch (err) {
            await this.mostrarErrorEnvio(err);
          } finally {
            this.enviando.set(false);
          }
          return undefined;
        },
      },
    },
  );

  constructor() {
    // Si cambia la publicación, se reinicia la lista.
    effect(() => {
      void this.cargarPrimera(this.publicacionId());
    });
  }

  private async mostrarErrorEnvio(err: unknown): Promise<void> {
    if (err instanceof HttpErrorResponse && err.status === 400) {
      await this.modal.error('Comentario inválido', 'Revisá el mensaje e intentá de nuevo.');
    } else if (err instanceof HttpErrorResponse && err.status === 404) {
      await this.modal.error(
        'Publicación no disponible',
        'Esta publicación ya no existe, por eso no se puede comentar.',
      );
    } else if (err instanceof HttpErrorResponse && err.status === 401) {
      // El interceptor ya cierra la sesión y avisa.
      return;
    } else {
      await this.modal.error(
        'No pudimos publicar tu comentario',
        'Intentá de nuevo en unos segundos.',
      );
    }
  }

  private async cargarPrimera(publicacionId: string): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    this.items.set([]);
    try {
      const pagina = await this.api.listar(publicacionId, POR_PAGINA, 0);
      this.items.set(pagina.items);
      this.total.set(pagina.total);
    } catch {
      this.error.set('No pudimos cargar los comentarios. Intentá de nuevo en unos segundos.');
    } finally {
      this.cargando.set(false);
    }
  }

  protected async cargarMas(): Promise<void> {
    if (this.cargandoMas() || !this.hayMas()) return;
    this.cargandoMas.set(true);
    this.error.set(null);
    try {
      const pagina = await this.api.listar(
        this.publicacionId(),
        POR_PAGINA,
        this.items().length,
      );
      this.items.update((lista) => [...lista, ...pagina.items]);
      this.total.set(pagina.total);
    } catch {
      this.error.set('No pudimos cargar más comentarios. Intentá de nuevo.');
    } finally {
      this.cargandoMas.set(false);
    }
  }

  protected formatDate(value?: string): string {
    return value
      ? new Date(value).toLocaleString('es-AR', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Ahora';
  }
}
