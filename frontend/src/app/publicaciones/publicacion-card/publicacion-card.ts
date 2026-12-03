/*
  es el componente de la tarjeta de una publicación en el listado. Recibe la publicación por input, la muestra resumida y genera el link al detalle. No pide datos al backend: solo muestra lo que le pasan y avisa al padre cuando el usuario hace algo.

  Dónde se usa:
  - publicaciones.ts la usa en su template con <app-publicacion-card>.
  - Usa la interfaz Publicacion.
  - El .html usa rutaDetalle y formatDate.
*/

import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompartirService } from '../../core/compartir-service';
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

  // Sprint 6: true si el usuario logueado ya guardo esta publicacion (lo calcula el padre, igual que yaLeDioLike).
  readonly guardada = input(false);

  readonly eliminar = output<Publicacion>(); //eliminar = output<Publicacion>() y toggleLike = output<Publicacion>(): eventos hacia el padre. La tarjeta no elimina ni da like por su cuenta: emite la publicación y publicaciones.ts decide qué hacer.
  readonly toggleLike = output<Publicacion>();
  // Sprint 6: Guardar / Quitar de guardados. Igual que toggleLike: la tarjeta solo avisa, el padre llama al backend.
  readonly toggleGuardar = output<Publicacion>();

  // Sprint 6: Compartir abre el modal global para elegir a quien se le comparte. Abrir un modal es solo interfaz
  // (no llama al backend), por eso la tarjeta lo hace directo en vez de avisar al padre.
  private readonly compartirService = inject(CompartirService);
  protected readonly compartir = () => this.compartirService.abrir(this.publicacion());

  // Ruta al detalle: /publicaciones/:id
  protected readonly rutaDetalle = computed(() => ['/publicaciones', this.publicacion()._id]);

  /* Ruta al perfil del autor: /usuarios/:id.
    - Si la publicación no tiene autor devuelve null
    - Si el autor es uno mismo redirige a perfil
    */
  protected readonly rutaAutor = computed(() => {
    const id = this.publicacion().autor?.id;
    return id ? ['/usuarios', id] : null;
  });
}


