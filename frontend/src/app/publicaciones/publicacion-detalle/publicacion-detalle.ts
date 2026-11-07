import { Component, effect, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Comentarios } from '../comentarios/comentarios';
import { Publicacion } from '../../core/publicacion';
import { PublicacionesApi } from '../publicaciones-api';
import { inject } from '@angular/core';

@Component({
  selector: 'app-publicacion-detalle',
  imports: [RouterLink, Comentarios],
  templateUrl: './publicacion-detalle.html',
  styleUrl: './publicacion-detalle.css',
})
export class PublicacionDetalle {
  private readonly api = inject(PublicacionesApi);

  // Llega desde la URL (withComponentInputBinding).
  readonly id = input.required<string>();

  protected readonly publicacion = signal<Publicacion | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);

  constructor() {
    effect(() => {
      void this.cargar(this.id());
    });
  }

  private async cargar(id: string): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      this.publicacion.set(await this.api.obtener(id));
    } catch {
      this.publicacion.set(null);
      this.error.set('No pudimos encontrar esta publicación. Puede que haya sido eliminada.');
    } finally {
      this.cargando.set(false);
    }
  }

  protected formatDate(value?: string): string {
    return value
      ? new Date(value).toLocaleDateString('es-AR', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        })
      : 'Ahora';
  }
}
