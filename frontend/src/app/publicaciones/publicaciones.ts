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
import { FormsModule } from '@angular/forms';
import { ModalService } from '../core/modal-service';
import { SesionService } from '../core/sesion-service';
import { Publicacion } from '../core/publicacion';
import { PublicacionesApi } from './publicaciones-api';
import { PublicacionCard } from './publicacion-card/publicacion-card';

const MAX_TITULO = 100;
const MAX_MENSAJE = 1000;
const MENSAJE_IMAGEN = 'La imagen debe ser una URL http o https válida';

@Component({
  selector: 'app-publicaciones',
  imports: [RouterLink, FormsModule, PublicacionCard],
  templateUrl: './publicaciones.html',
  styleUrl: './publicaciones.css',
})
export class Publicaciones implements OnInit {
  private readonly api = inject(PublicacionesApi);
  private readonly modal = inject(ModalService);
  private readonly sesion = inject(SesionService);
  protected readonly usuario = this.sesion.usuario;

  protected readonly publicaciones = signal<Publicacion[]>([]);
  protected readonly total = signal(0);
  protected readonly cargando = signal(false);
  protected readonly cargandoMas = signal(false);
  protected readonly enviando = signal(false);
  protected readonly intentado = signal(false);

  protected readonly maxTitulo = MAX_TITULO;
  protected readonly maxMensaje = MAX_MENSAJE;

  protected titulo = '';
  protected mensaje = '';
  protected imagen = '';

  private offset = 0;
  private readonly limit = 10;
  // Sprint 6: se suman 'guardados' (mas guardadas) y 'compartidos' (mas compartidas) a los ordenes por fecha y me gusta.
  protected orden: 'fecha' | 'likes' | 'guardados' | 'compartidos' = 'fecha';

  // ===== Scroll infinito =====
  // agotado: pasa a true cuando el servidor ya no trae publicaciones nuevas. Evita pedir para siempre.
  private readonly agotado = signal(false);

  // falloCarga: true si fallo la ultima carga. Frena la carga automatica y muestra el boton "Reintentar".
  protected readonly falloCarga = signal(false);

  // hayMas: quedan publicaciones por traer. El HTML dibuja el centinela solo si es true.
  protected readonly hayMas = computed(
    () => this.publicaciones().length < this.total() && !this.agotado(),
  );

  // solicitud: numero de la ultima carga pedida. Si llega una respuesta de una carga anterior
  // (por ejemplo, el usuario cambio el orden mientras cargaba), se descarta.
  private solicitud = 0;

  // centinela: referencia al <div #centinela> del HTML, que esta al final de la lista.
  // Es una signal porque el elemento aparece y desaparece con el @if del template.
  private readonly centinela = viewChild<ElementRef<HTMLElement>>('centinela');

  // observador: IntersectionObserver (API del navegador que avisa cuando un elemento entra en pantalla).
  // Vigila al centinela.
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
          // Si el centinela esta (o casi esta) a la vista, se pide la pagina siguiente.
          if (entradas.some((e) => e.isIntersecting)) void this.cargarMas();
        },
        // rootMargin: empieza a cargar 300px antes de llegar al final, para que casi no se note la espera.
        { rootMargin: '300px' },
      );
      this.observador.observe(el);
    });

    /* 
      ===== Chequeo periodico de publicaciones nuevas =====
        Cada INTERVALO_NUEVAS ms (25 segundos) se pregunta al servidor si hay publicaciones nuevas (ver revisarNuevas).
        Pide la primera página y pone arriba las publicaciones que todavía no estaban, sin duplicar por id.
    */
    const INTERVALO_NUEVAS = 25000;
    const temporizador = setInterval(() => void this.revisarNuevas(), INTERVALO_NUEVAS);

    // Con el evento visibilitychange, apenas la pestaña vuelve a estar visible hace un chequeo inmediato.
    const alCambiarVisibilidad = () => void this.revisarNuevas();
    document.addEventListener('visibilitychange', alCambiarVisibilidad);

    // Al salir de la pantalla se libera el observador, el intervalo y el listener.
    inject(DestroyRef).onDestroy(() => {
      this.observador?.disconnect();
      this.observador = null;
      clearInterval(temporizador);
      document.removeEventListener('visibilitychange', alCambiarVisibilidad);
    });
  }

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  // cargar() Evita cargas simultáneas y publicaciones repetidas si el usuario cambia el orden mientras carga.
  private async cargar(): Promise<boolean> {
    const miSolicitud = ++this.solicitud;
    const esPrimeraPagina = this.offset === 0;
    if (esPrimeraPagina) {
      // Una carga desde cero reinicia el estado del scroll infinito.
      this.agotado.set(false);
      this.falloCarga.set(false);
    }
    this.cargando.set(true);
    try {
      const respuesta = await this.api.listar(undefined, this.limit, this.offset, this.orden);
      // Si mientras esperabamos se pidio otra carga, esta respuesta quedo vieja: se descarta.
      if (miSolicitud !== this.solicitud) return false;

      this.total.set(respuesta.total);
      if (esPrimeraPagina) {
        this.publicaciones.set(respuesta.items);
      } else {
        // Deduplicacion: si entraron publicaciones nuevas, el servidor puede repetir algunas.
        const existentes = new Set(this.publicaciones().map((p) => p._id));
        const nuevas = respuesta.items.filter((p) => !p._id || !existentes.has(p._id));
        // Sin progreso (todo repetido o vacio): se marca como agotado para no entrar en bucle.
        if (nuevas.length === 0) this.agotado.set(true);
        this.publicaciones.set([...this.publicaciones(), ...nuevas]);
      }
      return true;
    } catch (err) {
      if (miSolicitud === this.solicitud) this.falloCarga.set(true);
      await this.mostrarError(err, 'No pudimos cargar las publicaciones');
      return false;
    } finally {
      if (miSolicitud === this.solicitud) this.cargando.set(false);
    }
  }

  // cambiarOrden(): al cambiar fecha/me gusta se vuelve a empezar desde la primera pagina.
  protected async cambiarOrden(): Promise<void> {
    this.offset = 0;
    await this.cargar();
    this.revisarCentinela();
  }

  // cargarMas(): la dispara el IntersectionObserver cuando el centinela entra en pantalla.
  // No hace nada si ya hay una carga en curso, si fallo la anterior o si no hay mas publicaciones.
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

  // revisandoNuevas: evita que dos chequeos corran a la vez (por ejemplo, intervalo + cambio de pestana).
  private revisandoNuevas = false;

  // revisarNuevas(): trae la primera pagina y pone ARRIBA las publicaciones que todavia no estan en la lista.
  // Solo corre si: el orden es por fecha (con orden por me gusta reordenar la lista sola desorientaria),
  // la pestana esta visible, y no hay otra carga en curso ni un error pendiente.
  // Los errores se ignoran en silencio: es un proceso de fondo y un modal cada 25 s molestaria.
  // (El 401 lo sigue manejando el interceptor.)
  private async revisarNuevas(): Promise<void> {
    if (this.revisandoNuevas || this.orden !== 'fecha') return;
    if (document.visibilityState !== 'visible') return;
    if (this.cargando() || this.cargandoMas() || this.falloCarga() || this.enviando()) return;

    // Guardamos el numero de solicitud: si cambia mientras esperamos, hubo otra carga y esta respuesta es vieja.
    const miSolicitud = this.solicitud;
    this.revisandoNuevas = true;
    try {
      const respuesta = await this.api.listar(undefined, this.limit, 0, 'fecha');
      if (miSolicitud !== this.solicitud || this.orden !== 'fecha' || this.cargandoMas()) return;

      // Nuevas = las que vinieron y todavia no estan en la lista (se compara por _id).
      const existentes = new Set(this.publicaciones().map((p) => p._id));
      // Sprint 6 (correccion): "nueva" = no esta en la lista Y es mas reciente que la mas reciente que ya se muestra.
      // Antes bastaba con "no esta en la lista": al eliminar una publicacion, una vieja que estaba fuera de la
      // primera pagina entraba en la respuesta del servidor, se la tomaba por nueva y se subia arriba de todo.
      // Si la lista esta vacia (o sin fechas), fechaMasReciente vale 0 y todo lo que traiga fecha cuenta como nuevo.
      const fechaMasReciente = this.publicaciones().reduce(
        (max, p) => Math.max(max, p.createdAt ? Date.parse(p.createdAt) : 0),
        0,
      );
      const nuevas = respuesta.items.filter(
        (p) => p._id && !existentes.has(p._id) && (!p.createdAt || Date.parse(p.createdAt) > fechaMasReciente),
      );
      this.total.set(respuesta.total);
      if (nuevas.length === 0) return;

      // Si TODAS las de la primera pagina son nuevas, pudo haber mas entre medio y quedar un hueco.
      // En ese caso se recarga la lista desde cero para no perder ninguna.
      if (nuevas.length === respuesta.items.length && this.publicaciones().length > 0) {
        this.offset = 0;
        await this.cargar();
        return;
      }

      // Caso normal: las nuevas van arriba. cargarMas() calcula el offset con publicaciones().length,
      // asi que sigue siendo correcto despues de agregarlas.
      this.publicaciones.set([...nuevas, ...this.publicaciones()]);
    } catch {
      // Chequeo de fondo: si falla, se reintenta solo en el proximo intervalo.
    } finally {
      this.revisandoNuevas = false;
    }
  }

  /* 
    reintentar(): lo usa el boton "Reintentar" que aparece solo si falla de carga.
    Protección contra bucles: si el servidor devuelve solo repetidas.
  */
  protected async reintentar(): Promise<void> {
    this.falloCarga.set(false);
    await this.cargarMas();
  }

  /*
   - revisarCentinela(): el observador solo avisa cuando el centinela CAMBIA de estado.
  */
  private revisarCentinela(): void {
    setTimeout(() => {
      const el = this.centinela()?.nativeElement;
      if (!el || !this.observador) return;
      this.observador.unobserve(el);
      this.observador.observe(el);
    }, 50);
  }

  protected errorTitulo(): string | null {
    const valor = this.titulo.trim();
    if (!valor) return 'El título es obligatorio';
    if (valor.length > MAX_TITULO) return `El título admite hasta ${MAX_TITULO} caracteres`;
    return null;
  }

  protected errorMensaje(): string | null {
    const valor = this.mensaje.trim();
    if (!valor) return 'El mensaje es obligatorio';
    if (valor.length > MAX_MENSAJE) return `El mensaje admite hasta ${MAX_MENSAJE} caracteres`;
    return null;
  }

  protected errorImagen(): string | null {
    const valor = this.imagen.trim();
    if (!valor) return null;
    try {
      const url = new URL(valor);
      return url.protocol === 'http:' || url.protocol === 'https:' ? null : MENSAJE_IMAGEN;
    } catch {
      return MENSAJE_IMAGEN;
    }
  }

  protected async crear(): Promise<void> {
    const usuarioId = this.sesion.usuarioId();
    if (!usuarioId) return;

    this.intentado.set(true);
    if (this.errorTitulo() || this.errorMensaje() || this.errorImagen()) return;

    this.enviando.set(true);
    try {
      await this.api.crear({
        titulo: this.titulo.trim(),
        mensaje: this.mensaje.trim(),
        imagen: this.imagen.trim() || null,
      });
      this.titulo = '';
      this.mensaje = '';
      this.imagen = '';
      this.intentado.set(false);
      this.offset = 0;
      await this.cargar();
    } catch (err) {
      await this.mostrarError(err, 'No pudimos publicar');
    } finally {
      this.enviando.set(false);
    }
  }

  protected yaLeDioLike(publicacion: Publicacion): boolean {
    const userId = this.sesion.usuarioId();
    return !!userId && !!publicacion.likes?.some((like) => like.userId === userId);
  }

  protected async toggleLike(publicacion: Publicacion): Promise<void> {
    const id = publicacion._id;
    const userId = this.sesion.usuarioId();
    if (!id || !userId) return;

    try {
      const actualizada = this.yaLeDioLike(publicacion)
        ? await this.api.quitarLike(id)
        : await this.api.agregarLike(id);
      this.publicaciones.update((lista) =>
        lista.map((item) => item._id === id ? actualizada : item),
      );
    } catch (err) {
      await this.mostrarError(err, 'No pudimos actualizar tu me gusta');
    }
  }

  // Sprint 6: true si el usuario logueado guardo la publicacion (su id esta en publicacion.guardados).
  protected yaGuardada(publicacion: Publicacion): boolean {
    const userId = this.sesion.usuarioId();
    return !!userId && !!publicacion.guardados?.includes(userId);
  }

  // Sprint 6: Guardar o Quitar segun el estado actual. Mismo patron que toggleLike: el backend devuelve la
  // publicacion actualizada (con guardados) y se reemplaza en la lista. Los errores (409, 404...) salen en un modal.
  protected async toggleGuardar(publicacion: Publicacion): Promise<void> {
    const id = publicacion._id;
    const userId = this.sesion.usuarioId();
    if (!id || !userId) return;

    try {
      const actualizada = this.yaGuardada(publicacion)
        ? await this.api.quitarGuardado(id)
        : await this.api.guardar(id);
      this.publicaciones.update((lista) =>
        lista.map((item) => (item._id === id ? actualizada : item)),
      );
    } catch (err) {
      await this.mostrarError(err, 'No pudimos actualizar tus guardados');
    }
  }

  // Puede eliminar: el creador si la publicación es propia o un administrador a traves del botón "Dar de baja" a cualquier publicación
  protected esPropia(publicacion: Publicacion): boolean {
    const u = this.usuario();
    return !!u && (u.perfil === 'administrador' || this.esCreador(publicacion));
  }

  private esCreador(publicacion: Publicacion): boolean {
    const u = this.usuario();
    return !!u && (publicacion.usuarioId === u._id || publicacion.usuarioId === u.correo);
  }

  // Si el administrador actúa sobre una publicación ajena, es una baja. Aparece el botón "Eliminar" si la publicación es propia y "Dar de baja" si es ajena. Que es lo que ve el admin
  protected etiquetaEliminar(publicacion: Publicacion): string {
    return this.esCreador(publicacion) ? 'Eliminar' : 'Dar de baja';
  }

  protected async eliminar(publicacion: Publicacion): Promise<void> {
    const id = publicacion._id;
    if (!id || !this.usuario()) return;

    const ajena = !this.esCreador(publicacion);
    const confirmado = await this.modal.confirmar(
      ajena ? 'Dar de baja publicación' : 'Eliminar publicación',
      ajena
        ? `Vas a dar de baja “${publicacion.titulo}”. La publicación y sus comentarios dejarán de estar disponibles.`
        : `Vas a eliminar “${publicacion.titulo}”. La publicación y sus comentarios dejarán de estar disponibles.`,
      ajena ? 'Dar de baja' : 'Eliminar',
    );
    if (!confirmado) return;

    try {
      await this.api.eliminar(id);
    } catch (err) {
      // El 401 lo maneja el interceptor (cierra sesión y avisa).
      if (err instanceof HttpErrorResponse && err.status === 401) return;
      await this.modal.error('No se pudo completar la acción', this.mensajeDeError(err));
      return;
    }

    this.publicaciones.update((lista) => lista.filter((item) => item._id !== id));
    this.total.update((total) => Math.max(0, total - 1));
  }

  private mensajeDeError(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) return 'No se pudo conectar con el servidor. Intentá de nuevo.';
      if (typeof err.error?.message === 'string') return err.error.message;
    }
    return 'Ocurrió un error inesperado. Intentá de nuevo.';
  }

  private async mostrarError(err: unknown, titulo: string): Promise<void> {
    // El 401 lo maneja el interceptor (cierra sesión y muestra su modal).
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

  protected formatDate(value: string): string {
    return new Date(value).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
}
