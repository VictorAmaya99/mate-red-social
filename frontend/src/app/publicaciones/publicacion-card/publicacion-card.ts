/*
  es el componente de la tarjeta de una publicación en el listado. Recibe la publicación por input, la muestra resumida y genera el link al detalle. No pide datos al backend: solo muestra lo que le pasan y avisa al padre cuando el usuario hace algo.

  Dónde se usa:
  - publicaciones.ts la usa en su template con <app-publicacion-card>.
  - Usa la interfaz Publicacion.
  - El .html usa rutaDetalle y formatDate.
*/

import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Publicacion } from '../../core/publicacion';
import { FechaRelativa } from '../../shared/pipes/fecha-relativa';
import { ImagenRota } from '../../shared/directivas/imagen-rota';

@Component({
  selector: 'app-publicacion-card',
  imports: [RouterLink, FechaRelativa, ImagenRota],
  templateUrl: './publicacion-card.html',
  styleUrl: './publicacion-card.css',
})
export class PublicacionCard {
  readonly publicacion = input.required<Publicacion>();
  // recibe esPropia y etiquetaEliminar como inputs, y al hacer click emite el evento eliminar.
  readonly esPropia = input(false);
  readonly etiquetaEliminar = input('Eliminar');
  
  readonly yaLeDioLike = input(false);

  readonly eliminar = output<Publicacion>(); //eliminar = output<Publicacion>() y toggleLike = output<Publicacion>(): eventos hacia el padre. La tarjeta no elimina ni da like por su cuenta: emite la publicación y publicaciones.ts decide qué hacer.
  readonly toggleLike = output<Publicacion>();

  // Ruta al detalle: /publicaciones/:id
  protected readonly rutaDetalle = computed(() => ['/publicaciones', this.publicacion()._id]);

  // Ruta al perfil del autor: /usuarios/:id.
  // Si la publicacion no tiene autor (por ejemplo, usuario eliminado) devuelve null:
  // con routerLink null Angular no genera enlace, asi no se navega a un perfil que no existe.
  // Si el autor es uno mismo igual se enlaza: la pantalla de perfil redirige a /perfil.
  protected readonly rutaAutor = computed(() => {
    const id = this.publicacion().autor?.id;
    return id ? ['/usuarios', id] : null;
  });
}


