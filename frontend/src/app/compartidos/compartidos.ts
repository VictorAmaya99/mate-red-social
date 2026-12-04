/*
  Sprint 6 - Pantalla Compartidos: muestra las publicaciones que OTROS usuarios le compartieron al usuario logueado, y
  QUIEN se las compartio (campo compartidoPor). Se puede interactuar con cada una: me gusta, guardar / quitar de
  guardados, compartir a otra persona y abrir el detalle.

  Datos: PublicacionesApi.listarCompartidas() -> GET /publicaciones/compartidas. El backend saca el usuario del token,
  asi que nadie puede pedir los compartidos de otro. Viene del mas reciente al mas antiguo.
  Si la misma publicacion te la compartieron dos personas aparece dos veces (una por cada quien la compartio).

  Dónde se usa: la ruta 'compartidos' de app.routes.ts y el menu del layout.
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
import { RouterLink } from '@angular/router';
import { Compartida } from '../core/compartida';
import { ModalService } from '../core/modal-service';
import { Publicacion } from '../core/publicacion';
import { SesionService } from '../core/sesion-service';
import { PublicacionCard } from '../publicaciones/publicacion-card/publicacion-card';
import { PublicacionesApi } from '../publicaciones/publicaciones-api';
import { FechaRelativa } from '../shared/pipes/fecha-relativa';

@Component({
  selector: 'app-compartidos',
  imports: [RouterLink, PublicacionCard, FechaRelativa],
  templateUrl: './compartidos.html',
  styleUrl: './compartidos.css',
})
export class Compartidos implements OnInit {
  private readonly api = inject(PublicacionesApi);
  private readonly modal = inject(ModalService);
  private readonly sesion = inject(SesionService);

  protected readonly items = signal<Compartida[]>([]);
  protected readonly total = signal(0);
  protected readonly cargando = signal(false);
  protected readonly cargandoMas = signal(false);

  private offset = 0;
  private readonly limit = 10;

  // ===== Scroll infinito (mismo mecanismo que el listado principal y Guardados) =====
  private readonly agotado = signal(false);
  protected readonly falloCarga = signal(false);
  protected readonly hayMas = computed(() => this.items().length < this.total() && !this.agotado());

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

  // cargar(): pide una pagina de compartidas. Con offset 0 reemplaza la lista; si no, agrega al final.
  private async cargar(): Promise<boolean> {
    const esPrimeraPagina = this.offset === 0;
    if (esPrimeraPagina) {
      this.agotado.set(false);
      this.falloCarga.set(false);
    }
    this.cargando.set(true);
    try {
      const respuesta = await this.api.listarCompartidas(this.limit, this.offset);
      this.total.set(respuesta.total);
      if (esPrimeraPagina) {
        this.items.set(respuesta.items);
      } else {
        // Deduplicacion por id del registro de compartido; sin progreso se marca agotado para no entrar en bucle.
        const existentes = new Set(this.items().map((i) => i._id));
        const nuevos = respuesta.items.filter((i) => !existentes.has(i._id));
        if (nuevos.length === 0) this.agotado.set(true);
        this.items.set([...this.items(), ...nuevos]);
      }
      return true;
    } catch (err) {
      this.falloCarga.set(true);
      await this.mostrarError(err, 'No pudimos cargar tus compartidos');
      return false;
    } finally {
      this.cargando.set(false);
    }
  }

  // cargarMas(): la dispara el observador. No hace nada si ya hay una carga, si fallo la anterior o si no hay mas.
  protected async cargarMas(): Promise<void> {
    if (this.cargando() || this.cargandoMas() || this.falloCarga() || !this.hayMas()) return;
    this.cargandoMas.set(true);
    try {
      this.offset = this.items().length;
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

  // reemplazar(): pone la publicacion actualizada en TODOS los items que la contienen (si dos personas te la
  // compartieron, aparece dos veces y las dos tienen que verse igual).
  private reemplazar(actualizada: Publicacion): void {
    this.items.update((lista) =>
      lista.map((i) => (i.publicacion._id === actualizada._id ? { ...i, publicacion: actualizada } : i)),
    );
  }

  protected async toggleLike(publicacion: Publicacion): Promise<void> {
    const id = publicacion._id;
    if (!id || !this.sesion.usuarioId()) return;
    try {
      const actualizada = this.yaLeDioLike(publicacion)
        ? await this.api.quitarLike(id)
        : await this.api.agregarLike(id);
      this.reemplazar(actualizada);
    } catch (err) {
      await this.mostrarError(err, 'No pudimos actualizar tu me gusta');
    }
  }

  // toggleGuardar(): a diferencia de la pantalla Guardados, aca la publicacion NO sale de la lista al quitarla de
  // guardados (la lista es "lo que te compartieron"): solo cambia el boton.
  protected async toggleGuardar(publicacion: Publicacion): Promise<void> {
    const id = publicacion._id;
    if (!id || !this.sesion.usuarioId()) return;
    try {
      const actualizada = this.yaGuardada(publicacion)
        ? await this.api.quitarGuardado(id)
        : await this.api.guardar(id);
      this.reemplazar(actualizada);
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
