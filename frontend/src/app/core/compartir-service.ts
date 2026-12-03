/*
  Sprint 6 - Servicio que abre y cierra el modal de Compartir. Guarda QUE publicacion se esta compartiendo (o null si
  el modal esta cerrado). No dibuja nada: lo dibuja shared/modal-compartir. Cualquier pantalla lo inyecta y llama a abrir().
  Mismo estilo que ModalService, pero este modal tiene contenido propio (lista de usuarios), por eso no usa ModalService.

  Dónde se usa: publicacion-card.ts, publicacion-detalle.ts y modal-compartir.ts.
*/

import { Injectable, signal } from '@angular/core';
import { Publicacion } from './publicacion';

@Injectable({ providedIn: 'root' })
export class CompartirService {
  // La publicacion que se esta compartiendo, o null si no hay modal abierto.
  readonly publicacion = signal<Publicacion | null>(null);

  abrir(publicacion: Publicacion): void {
    this.publicacion.set(publicacion);
  }

  cerrar(): void {
    this.publicacion.set(null);
  }
}
