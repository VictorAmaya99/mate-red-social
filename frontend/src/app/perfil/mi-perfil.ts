import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SesionService } from '../core/sesion-service';
import { Publicacion } from '../core/publicacion';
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
  protected readonly usuario = inject(SesionService).usuario;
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
    const u = this.usuario();
    if (!u) return;

    this.cargando.set(true);
    try {
      const respuesta = await this.api.listar(u._id ?? u.correo, 3, 0);
      this.publicaciones.set(respuesta.items);
    } finally {
      this.cargando.set(false);
    }
  }

  protected comentarioFijo(publicacion: Publicacion): string | null {
    const titulo = publicacion.titulo.toLowerCase();

    if (titulo.startsWith('viern')) {
      return 'Ese es el mejor plan, sin presión y con buena onda 🙌 Yo me sumo a la música.';
    }
    if (titulo.includes('domingo tranquilo')) {
      return 'Combo perfecto 🧉🎬 ¿Qué peli van a ver? Se aceptan recomendaciones.';
    }
    if (titulo.includes('arranque de semana')) {
      return 'Lo primero es el mate, después ya vemos qué onda con el resto de la semana 🧉😄';
    }
    if (titulo.includes('inicio de semana')) {
      return 'Jaja, el lunes no se esquiva, se sobrevive 😎 Un gran primer post, a seguir posteando.';
    }
    if (titulo.trim() === 'hola') {
      return '¡Hola, hola! 👋 Qué bueno verte por acá, bienvenido/a a la ronda.';
    }
    return null;
  }
}
