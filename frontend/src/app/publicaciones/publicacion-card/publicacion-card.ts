import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Publicacion } from '../../core/publicacion';

@Component({
  selector: 'app-publicacion-card',
  imports: [RouterLink],
  templateUrl: './publicacion-card.html',
  styleUrl: './publicacion-card.css',
})
export class PublicacionCard {
  readonly publicacion = input.required<Publicacion>();
  readonly esPropia = input(false);
  readonly etiquetaEliminar = input('Eliminar');
  readonly yaLeDioLike = input(false);

  readonly eliminar = output<Publicacion>();
  readonly toggleLike = output<Publicacion>();

  // Ruta al detalle: /publicaciones/:id
  protected readonly rutaDetalle = computed(() => ['/publicaciones', this.publicacion()._id]);

  protected formatDate(value?: string): string {
    return value
      ? new Date(value).toLocaleDateString('es-AR', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : 'Ahora';
  }
}
