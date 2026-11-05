import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SesionService } from '../core/sesion-service';
import { Publicacion } from '../core/publicacion';
import { PublicacionesApi } from './publicaciones-api';
import { PublicacionCard } from './publicacion-card/publicacion-card';

@Component({
  selector: 'app-publicaciones',
  imports: [RouterLink, FormsModule, PublicacionCard],
  templateUrl: './publicaciones.html',
  styleUrl: './publicaciones.css',
})
export class Publicaciones implements OnInit {
  private readonly api = inject(PublicacionesApi);
  protected readonly usuario = inject(SesionService).usuario;

  protected readonly publicaciones = signal<Publicacion[]>([]);
  protected readonly total = signal(0);
  protected readonly cargando = signal(false);
  protected readonly cargandoMas = signal(false);
  protected readonly enviando = signal(false);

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

  protected async crear(): Promise<void> {
    const u = this.usuario();
    if (!u) return;

    if (!this.titulo.trim() || !this.mensaje.trim()) return;

    this.enviando.set(true);
    try {
      await this.api.crear({
        titulo: this.titulo.trim(),
        mensaje: this.mensaje.trim(),
        imagen: this.imagen.trim() || null,
        usuarioId: u._id ?? u.correo,
      });
      this.titulo = '';
      this.mensaje = '';
      this.imagen = '';
      this.offset = 0;
      await this.cargar();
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

    const actualizada = this.yaLeDioLike(publicacion)
      ? await this.api.quitarLike(id, userId)
      : await this.api.agregarLike(id, userId);
    this.publicaciones.update((lista) =>
      lista.map((item) => item._id === id ? actualizada : item),
    );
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

    await this.api.eliminar(id, usuarioId);
    this.publicaciones.update((lista) => lista.filter((item) => item._id !== id));
    this.total.update((total) => Math.max(0, total - 1));
  }

  protected formatDate(value: string): string {
    return new Date(value).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
}
