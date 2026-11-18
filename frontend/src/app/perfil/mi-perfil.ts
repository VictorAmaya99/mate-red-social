import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SesionService } from '../core/sesion-service';
import { Publicacion } from '../core/publicacion';
import { PublicacionesApi } from '../publicaciones/publicaciones-api';

@Component({
  selector: 'app-mi-perfil',
  imports: [RouterLink],
  templateUrl: 'mi-perfil.html',
  styleUrl: 'mi-perfil.css',
})
export class MiPerfil {
  private readonly sesion = inject(SesionService);
  protected readonly usuario = this.sesion.usuario;
  private readonly api = inject(PublicacionesApi);

  protected readonly publicaciones = signal<Publicacion[]>([]);
  protected readonly cargando = signal(false);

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
