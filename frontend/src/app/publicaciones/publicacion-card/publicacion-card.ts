import { Component, input, output } from '@angular/core';
import { Publicacion } from '../../core/publicacion';

@Component({
  selector: 'app-publicacion-card',
  templateUrl: './publicacion-card.html',
  styleUrl: './publicacion-card.css',
})
export class PublicacionCard {
  readonly publicacion = input.required<Publicacion>();
  readonly esPropia = input(false);
  readonly yaLeDioLike = input(false);

  readonly eliminar = output<Publicacion>();
  readonly toggleLike = output<Publicacion>();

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
