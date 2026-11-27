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

  // id = input.required<string>(): el :id de la ruta publicaciones/:id llega como input gracias a withComponentInputBinding(). Es un signal: se lee con this.id(). required obliga a que siempre exista.
  readonly id = input.required<string>();

  protected readonly publicacion = signal<Publicacion | null>(null); // publicacion = signal<Publicacion | null>(null): la publicación cargada, o null si todavía no hay o falló.
  protected readonly cargando = signal(true); // cargando = signal(true): arranca en true para mostrar un estado de carga.
  protected readonly error = signal<string | null>(null); //error = signal<string | null>(null): mensaje si no se encuentra la publicación.

  constructor() {
    // effect(() => { void this.cargar(this.id()) }): lee this.id() dentro del effect, así que se vuelve a ejecutar cada vez que cambia el id. Si navegás de una publicación a otra con el mismo componente, recarga sola. El void indica que no se espera la promesa.
    effect(() => {
      void this.cargar(this.id());
    });
  }

  /*
    cargar(id): 
    - Pone cargando en true y limpia el error.
    - await this.api.obtener(id) pide la publicación a PublicacionesApi y la guarda con set.
    - Si falla (404, eliminada), deja publicacion en null y guarda el mensaje de error.
    - finally: siempre apaga cargando, haya salido bien o mal.
  */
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
