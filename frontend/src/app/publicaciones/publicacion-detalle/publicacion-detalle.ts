import { Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Publicacion } from '../../core/publicacion';
import { FechaRelativa } from '../../shared/pipes/fecha-relativa';
import { ImagenRota } from '../../shared/directivas/imagen-rota';
import { Comentarios } from '../comentarios/comentarios';
import { PublicacionesApi } from '../publicaciones-api';

@Component({
  selector: 'app-publicacion-detalle',
  imports: [RouterLink, Comentarios, FechaRelativa, ImagenRota],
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
}
