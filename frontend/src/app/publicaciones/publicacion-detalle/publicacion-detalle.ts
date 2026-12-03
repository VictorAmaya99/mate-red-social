import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Publicacion } from '../../core/publicacion';
import { FechaRelativa } from '../../shared/pipes/fecha-relativa';
import { ImagenRota } from '../../shared/directivas/imagen-rota';
import { Comentarios } from '../comentarios/comentarios';
import { PublicacionesApi } from '../publicaciones-api';
import { ModalService } from '../../core/modal-service';
import { SesionService } from '../../core/sesion-service';
import { CompartirService } from '../../core/compartir-service';

@Component({
  selector: 'app-publicacion-detalle',
  imports: [RouterLink, Comentarios, FechaRelativa, ImagenRota],
  templateUrl: './publicacion-detalle.html',
  styleUrl: './publicacion-detalle.css',
})
export class PublicacionDetalle {
  private readonly api = inject(PublicacionesApi);
  // Sprint 6: el modal muestra los errores de guardar (sin alert) y la sesion dice quien es el usuario logueado.
  private readonly modal = inject(ModalService);
  private readonly sesion = inject(SesionService);
  // Sprint 6: abre el modal global de Compartir.
  private readonly compartirService = inject(CompartirService);

  // id = input.required<string>(): el :id de la ruta publicaciones/:id llega como input gracias a withComponentInputBinding(). Es un signal: se lee con this.id(). required obliga a que siempre exista.
  readonly id = input.required<string>();

  protected readonly publicacion = signal<Publicacion | null>(null); // publicacion = signal<Publicacion | null>(null): la publicación cargada, o null si todavía no hay o falló.
  protected readonly cargando = signal(true); // cargando = signal(true): arranca en true para mostrar un estado de carga.
  protected readonly error = signal<string | null>(null); //error = signal<string | null>(null): mensaje si no se encuentra la publicación.

  // Sprint 6: guardando evita el doble clic mientras se espera al backend (el segundo clic daria 409).
  protected readonly guardando = signal(false);

  // Sprint 6: true si el usuario logueado guardo esta publicacion (su id esta en publicacion.guardados).
  protected readonly guardada = computed(() => {
    const userId = this.sesion.usuarioId();
    return !!userId && !!this.publicacion()?.guardados?.includes(userId);
  });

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

  // Sprint 6: Compartir abre el modal global para elegir a que usuario se le comparte la publicacion mostrada.
  protected compartir(): void {
    const pub = this.publicacion();
    if (pub) this.compartirService.abrir(pub);
  }

  // Sprint 6: Guardar o Quitar segun el estado actual. El backend devuelve la publicacion actualizada y se
  // reemplaza la que se muestra. El 401 lo maneja el interceptor; el resto de los errores salen en un modal.
  protected async toggleGuardar(): Promise<void> {
    const id = this.publicacion()?._id;
    if (!id || this.guardando()) return;

    this.guardando.set(true);
    try {
      this.publicacion.set(
        this.guardada() ? await this.api.quitarGuardado(id) : await this.api.guardar(id),
      );
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 401) return;
      const detalle = err instanceof HttpErrorResponse ? err.error?.message : null;
      await this.modal.error(
        'No pudimos actualizar tus guardados',
        typeof detalle === 'string' ? detalle : 'Intentá de nuevo en unos segundos.',
      );
    } finally {
      this.guardando.set(false);
    }
  }
}
