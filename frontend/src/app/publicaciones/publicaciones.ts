import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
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
  protected readonly usuario = inject(SesionService).usuario;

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
  protected orden: 'fecha' | 'likes' = 'fecha';

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  private async cargar(): Promise<void> {
    this.cargando.set(true);
    try {
      const respuesta = await this.api.listar(undefined, this.limit, this.offset, this.orden);
      this.total.set(respuesta.total);
      this.publicaciones.set(this.offset === 0 ? respuesta.items : [...this.publicaciones(), ...respuesta.items]);
    } catch (err) {
      await this.mostrarError(err, 'No pudimos cargar las publicaciones');
    } finally {
      this.cargando.set(false);
    }
  }

  protected async cambiarOrden(): Promise<void> {
    this.offset = 0;
    await this.cargar();
  }

  protected async cargarMas(): Promise<void> {
    this.cargandoMas.set(true);
    try {
      this.offset = this.publicaciones().length;
      await this.cargar();
    } finally {
      this.cargandoMas.set(false);
    }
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
    const u = this.usuario();
    if (!u) return;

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
    const u = this.usuario();
    const userId = u?._id ?? u?.correo;
    return !!userId && !!publicacion.likes?.some((like) => like.userId === userId);
  }

  protected async toggleLike(publicacion: Publicacion): Promise<void> {
    const u = this.usuario();
    const id = publicacion._id;
    const userId = u?._id ?? u?.correo;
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

  protected esPropia(publicacion: Publicacion): boolean {
    const u = this.usuario();
    return !!u && (
      u.perfil === 'administrador' ||
      publicacion.usuarioId === u._id ||
      publicacion.usuarioId === u.correo
    );
  }

  protected async eliminar(publicacion: Publicacion): Promise<void> {
    const u = this.usuario();
    const id = publicacion._id;
    const usuarioId = u?._id ?? u?.correo;
    if (!id || !usuarioId) return;

    try {
      await this.api.eliminar(id);
      this.publicaciones.update((lista) => lista.filter((item) => item._id !== id));
      this.total.update((total) => Math.max(0, total - 1));
    } catch (err) {
      await this.mostrarError(err, 'No pudimos eliminar la publicación');
    }
  }

  protected formatDate(value: string): string {
    return new Date(value).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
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
}
