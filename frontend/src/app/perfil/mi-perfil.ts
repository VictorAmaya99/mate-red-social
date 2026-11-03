import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SesionService } from '../core/sesion-service';
import { Publicacion } from '../core/publicacion';
import { PublicacionesApi } from '../publicaciones/publicaciones-api';

@Component({
  selector: 'app-mi-perfil',
  imports: [RouterLink],
  template: `
    <section class="pagina">
      @if (usuario(); as u) {
        <div class="card tarjeta">
          <div class="cabecera">
            @if (u.imagenPerfil) {
              <img class="avatar avatar-lg" [src]="u.imagenPerfil" [alt]="'Foto de ' + u.nombreUsuario" />
            } @else {
              <div class="avatar avatar-lg iniciales" aria-hidden="true">{{ iniciales() }}</div>
            }
            <div>
              <h1>{{ u.nombre }} {{ u.apellido }}</h1>
              <p class="texto-suave">@{{ u.nombreUsuario }}</p>
              <span class="etiqueta">{{ u.perfil === 'administrador' ? 'Administrador' : 'Usuario' }}</span>
            </div>
          </div>

          <p class="descripcion">{{ u.descripcion }}</p>

          <dl class="datos">
            <div>
              <dt>Correo</dt>
              <dd>{{ u.correo }}</dd>
            </div>
            <div>
              <dt>Fecha de nacimiento</dt>
              <dd>{{ fechaNacimiento() }}</dd>
            </div>
          </dl>

          <div class="publicaciones">
            <h2>Últimas 3 publicaciones</h2>

            @if (cargando()) {
              <p class="texto-suave">Cargando publicaciones...</p>
            } @else if (publicaciones().length === 0) {
              <p class="texto-suave">Todavía no publicaste nada.</p>
            } @else {
              @for (publicacion of publicaciones(); track publicacion._id || publicacion.titulo) {
                <article class="publicacion">
                  <h3>{{ publicacion.titulo }}</h3>
                  <p>{{ publicacion.mensaje }}</p>
                  <small>{{ publicacion.createdAt ? formatDate(publicacion.createdAt) : 'Ahora' }}</small>
                  @if (['mechita', 'neo2000'].includes(u.nombreUsuario.toLowerCase()) && comentarioFijo(publicacion); as comentario) {
                    <p class="texto-suave">💬 {{ comentario }}</p>
                  }
                </article>
              }
            }
          </div>

        </div>
      } @else {
        <div class="card tarjeta vacio">
          <p class="texto-suave">Ingresá a tu cuenta para ver tu perfil.</p>
          <a class="btn btn-primario" routerLink="/login">Ingresar</a>
        </div>
      }
    </section>
  `,
  styles: `
    .pagina { display: flex; justify-content: center; padding: var(--esp-6) 0; }
    .tarjeta { width: 100%; max-width: 42rem; padding: var(--esp-6) var(--esp-5); }
    .cabecera { display: flex; align-items: center; gap: var(--esp-5); }
    .avatar { width: 5rem; height: 5rem; border-radius: 50%; object-fit: cover; }
    .avatar-lg { width: 5rem; height: 5rem; }
    .iniciales {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--texto-xl);
      font-weight: 800;
      color: var(--color-primario);
      background: var(--color-fondo-suave);
    }
    .etiqueta {
      display: inline-block;
      margin-top: var(--esp-2);
      padding: var(--esp-1) var(--esp-3);
      border-radius: var(--radio-pildota);
      background: var(--color-fondo-suave);
      color: var(--color-primario);
      font-size: var(--texto-xs);
      font-weight: 700;
    }
    .descripcion { margin: var(--esp-5) 0; line-height: 1.6; }
    .datos { display: grid; grid-template-columns: 1fr 1fr; gap: var(--esp-4); margin: 0; }
    dt { font-size: var(--texto-xs); color: var(--color-texto-suave); font-weight: 700; }
    dd { margin: var(--esp-1) 0 0; word-break: break-word; }
    .publicaciones { margin-top: var(--esp-6); }
    .publicaciones h2 { margin-bottom: var(--esp-3); }
    .publicacion {
      padding: var(--esp-4);
      border: 1px solid var(--color-borde);
      border-radius: var(--radio-md);
      margin-bottom: var(--esp-3);
    }
    .publicacion h3 { margin: 0 0 var(--esp-2); }
    .publicacion p { margin: 0; line-height: 1.6; }
    .publicacion small { display: block; margin-top: var(--esp-2); color: var(--color-texto-suave); }
    .vacio { display: flex; flex-direction: column; align-items: center; gap: var(--esp-4); text-align: center; }
    @media (max-width: 720px) {
      .cabecera { flex-direction: column; text-align: center; }
      .datos { grid-template-columns: 1fr; }
    }
  `,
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

  protected formatDate(value: string): string {
    return new Date(value).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
}
