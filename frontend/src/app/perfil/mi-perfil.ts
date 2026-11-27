import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SesionService } from '../core/sesion-service';
import { Publicacion } from '../core/publicacion';
import { Comentario } from '../core/comentario';
import { ComentariosApi } from '../publicaciones/comentarios-api';
import { PublicacionesApi } from '../publicaciones/publicaciones-api';
import { FechaRelativa } from '../shared/pipes/fecha-relativa';
import { Recortar } from '../shared/pipes/recortar';
import { ImagenRota } from '../shared/directivas/imagen-rota';

@Component({
  selector: 'app-mi-perfil',
  imports: [RouterLink, FechaRelativa, Recortar, ImagenRota],
  templateUrl: 'mi-perfil.html',
  styleUrl: 'mi-perfil.css',
})
export class MiPerfil {
  private readonly sesion = inject(SesionService);
  protected readonly usuario = this.sesion.usuario;
  private readonly api = inject(PublicacionesApi);
  private readonly comentariosApi = inject(ComentariosApi); 

  protected readonly publicaciones = signal<Publicacion[]>([]);
  protected readonly cargando = signal(false);
  // Ultimos comentarios reales de cada publicacion, por id de publicacion.
  protected readonly comentarios = signal<Record<string, Comentario[]>>({}); 

  async ngOnInit(): Promise<void> {
    await this.cargarPublicaciones();
  }

  protected readonly iniciales = computed(() => {
    const u = this.usuario();
    return u ? `${u.nombre.charAt(0)}${u.apellido.charAt(0)}` : '';
  });

  protected readonly fechaNacimiento = computed(() => {
    const u = this.usuario();
    if (!u) return '';
    return new Date(u.fechaNacimiento).toLocaleDateString('es-AR', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  });

  private async cargarPublicaciones(): Promise<void> {
    const usuarioId = this.sesion.usuarioId();
    if (!usuarioId) return;

    this.cargando.set(true);
    try {
      const respuesta = await this.api.listar(usuarioId, 3, 0);
      this.publicaciones.set(respuesta.items);

      const entradas = await Promise.all(
        respuesta.items
          .filter((p) => !!p._id)
          .map(async (p) => {
            try {
              const pagina = await this.comentariosApi.listar(p._id as string, 3, 0);
              return [p._id as string, pagina.items] as const;
            } catch {
              return [p._id as string, [] as Comentario[]] as const;
            }
          }),
      );
      this.comentarios.set(Object.fromEntries(entradas));
    } finally {
      this.cargando.set(false);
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
