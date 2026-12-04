/*
  Sprint 6 - Pantalla Guardados: muestra las publicaciones que guardo el usuario logueado y deja interactuar con ellas
  (me gusta, quitar de guardados, abrir el detalle). Es una version liviana del listado de publicaciones:
  no tiene formulario de crear ni chequeo periodico de nuevas, pero si scroll infinito y selector de orden.

  Datos: PublicacionesApi.listar(..., guardadas = true). El backend saca el usuario del token, asi que nadie puede
  pedir los guardados de otro. Dónde se usa: la ruta 'guardados' de app.routes.ts y el menu del layout.
*/

import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ModalService } from '../core/modal-service';
import { Publicacion } from '../core/publicacion';
import { SesionService } from '../core/sesion-service';
import { PublicacionCard } from '../publicaciones/publicacion-card/publicacion-card';
import { PublicacionesApi } from '../publicaciones/publicaciones-api';

@Component({
  selector: 'app-guardados',
  imports: [RouterLink, FormsModule, PublicacionCard],
  templateUrl: './guardados.html',
  styleUrl: './guardados.css',
})
export class Guardados implements OnInit {
  private readonly api = inject(PublicacionesApi);
  private readonly modal = inject(ModalService);
  private readonly sesion = inject(SesionService);

  protected readonly publicaciones = signal<Publicacion[]>([]);
  protected readonly total = signal(0);
  protected readonly cargando = signal(false);
  protected readonly cargandoMas = signal(false);

  private offset = 0;
  private readonly limit = 10;
  protected orden: 'fecha' | 'likes' | 'guardados' | 'compartidos' = 'fecha';

  // ===== Scroll infinito (mismo mecanismo que el listado principal) =====
  // agotado: el servidor ya no trae nada nuevo. falloCarga: la ultima carga fallo (se frena y se ofrece Reintentar).
  private readonly agotado = signal(false);
  protected readonly falloCarga = signal(false);
  protected readonly hayMas = computed(
    () => this.publicaciones().length < this.total() && !this.agotado(),
  );

  // solicitud: numero de la ultima carga pedida; una respuesta de una carga anterior se descarta.
  private solicitud = 0;

  // centinela: elemento invisible al final de la lista que vigila el IntersectionObserver.
  private readonly centinela = viewChild<ElementRef<HTMLElement>>('centinela');
  private observador: IntersectionObserver | null = null;

  constructor() {
    // Cada vez que el centinela aparece o desaparece, se rearma el observador.
    effect(() => {
      const el = this.centinela()?.nativeElement;
      this.observador?.disconnect();
      this.observador = null;
      if (!el) return;

      this.observador = new IntersectionObserver(
        (entradas) => {
          if (entradas.some((e) => e.isIntersecting)) void this.cargarMas();
        },
        { rootMargin: '300px' },
      );
      this.observador.observe(el);
    });

    // Al salir de la pantalla se libera el observador.
    inject(DestroyRef).onDestroy(() => {
      this.observador?.disconnect();
      this.observador = null;
    });
  }

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  // cargar(): pide una pagina de guardadas (el ultimo parametro, true, es el filtro guardadas=true).
  private async cargar(): Promise<boolean> {
    const miSolicitud = ++this.solicitud;
    const esPrimeraPagina = this.offset === 0;
    if (esPrimeraPagina) {
      this.agotado.set(false);
      this.falloCarga.set(false);
    }
    this.cargando.set(true);
    try {
      const respuesta = await this.api.listar(undefined, this.limit, this.offset, this.orden, true);
      if (miSolicitud !== this.solicitud) return false;

      this.total.set(respuesta.total);
      if (esPrimeraPagina) {
        this.publicaciones.set(respuesta.items);
      } else {
        // Deduplicacion por id, y si no hubo progreso se marca agotado para no entrar en bucle.
        const existentes = new Set(this.publicaciones().map((p) => p._id));
        const nuevas = respuesta.items.filter((p) => !p._id || !existentes.has(p._id));
        if (nuevas.length === 0) this.agotado.set(true);
        this.publicaciones.set([...this.publicaciones(), ...nuevas]);
      }
      return true;
    } catch (err) {
      if (miSolicitud === this.solicitud) this.falloCarga.set(true);
      await this.mostrarError(err, 'No pudimos cargar tus guardados');
      return false;
    } finally {
      if (miSolicitud === this.solicitud) this.cargando.set(false);
    }
  }

  // cambiarOrden(): al cambiar el orden se vuelve a empezar desde la primera pagina.
  protected async cambiarOrden(): Promise<void> {
    this.offset = 0;
    await this.cargar();
    this.revisarCentinela();
  }

  // cargarMas(): la dispara el observador. No hace nada si ya hay una carga, si fallo la anterior o si no hay mas.
  protected async cargarMas(): Promise<void> {
    if (this.cargando() || this.cargandoMas() || this.falloCarga() || !this.hayMas()) return;
    this.cargandoMas.set(true);
    try {
      this.offset = this.publicaciones().length;
      const ok = await this.cargar();
      if (ok) this.revisarCentinela();
    } finally {
      this.cargandoMas.set(false);
    }
  }

  protected async reintentar(): Promise<void> {
    this.falloCarga.set(false);
    await this.cargarMas();
  }

  // revisarCentinela(): el observador solo avisa cuando el centinela CAMBIA de estado; se lo vuelve a armar.
  private revisarCentinela(): void {
    setTimeout(() => {
      const el = this.centinela()?.nativeElement;
      if (!el || !this.observador) return;
      this.observador.unobserve(el);
      this.observador.observe(el);
    }, 50);
  }

  // ===== Interaccion con las tarjetas =====
  protected yaLeDioLike(publicacion: Publicacion): boolean {
    const userId = this.sesion.usuarioId();
    return !!userId && !!publicacion.likes?.some((like) => like.userId === userId);
  }

  protected yaGuardada(publicacion: Publicacion): boolean {
    const userId = this.sesion.usuarioId();
    return !!userId && !!publicacion.guardados?.includes(userId);
  }

  protected async toggleLike(publicacion: Publicacion): Promise<void> {
    const id = publicacion._id;
    if (!id || !this.sesion.usuarioId()) return;
    try {
      const actualizada = this.yaLeDioLike(publicacion)
        ? await this.api.quitarLike(id)
        : await this.api.agregarLike(id);
      this.publicaciones.update((lista) => lista.map((item) => (item._id === id ? actualizada : item)));
    } catch (err) {
      await this.mostrarError(err, 'No pudimos actualizar tu me gusta');
    }
  }

  // toggleGuardar(): en esta pantalla todas estan guardadas, asi que el boton las QUITA. Al quitarla desaparece de
  // la lista y baja el total. El offset sigue bien: el servidor tambien la dejo de listar.
  protected async toggleGuardar(publicacion: Publicacion): Promise<void> {
    const id = publicacion._id;
    if (!id || !this.sesion.usuarioId()) return;
    try {
      await this.api.quitarGuardado(id);
      this.publicaciones.update((lista) => lista.filter((item) => item._id !== id));
      this.total.update((total) => Math.max(0, total - 1));
    } catch (err) {
      await this.mostrarError(err, 'No pudimos actualizar tus guardados');
    }
  }

  // Errores: el 401 lo maneja el interceptor; 400/403/404/409 muestran el mensaje del backend; el resto, un aviso de conexion.
  private async mostrarError(err: unknown, titulo: string): Promise<void> {
    if (err instanceof HttpErrorResponse && err.status === 401) return;

    if (err instanceof HttpErrorResponse && [400, 403, 404, 409].includes(err.status)) {
      const detalle = err.error?.message;
      const texto = Array.isArray(detalle)
        ? detalle.join('. ')
        : (detalle ?? 'Revisá los datos e intentá de nuevo.');
      await this.modal.error(titulo, texto);
    } else {
      await this.modal.error(
        'No pudimos conectar con el servidor',
        'Intentá de nuevo en unos segundos. Si es el primer ingreso del día, el servidor puede tardar hasta 30 segundos en despertar.',
      );
    }
  }
}
