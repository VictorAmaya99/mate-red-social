import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Publicacion } from '../../core/publicacion';
import { FechaRelativa } from '../../shared/pipes/fecha-relativa';

@Component({
  selector: 'app-publicacion-card',
  imports: [RouterLink, FechaRelativa],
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
}
