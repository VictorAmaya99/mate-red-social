import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SesionService } from '../core/sesion-service';
import { Publicacion } from '../core/publicacion';
import { PublicacionesApi } from './publicaciones-api';

@Component({
  selector: 'app-publicaciones',
  imports: [RouterLink, FormsModule],
  template: `
    <section class="pagina">
      <header class="encabezado">
        <h1>Publicaciones</h1>
        @if (usuario(); as u) {
          <p class="texto-suave">Hola, {{ u.nombre }}. Esto es lo último en Mate.</p>
        } @else {
          <p class="texto-suave">Ingresá para ver y compartir publicaciones.</p>
        }
      </header>


      @if (usuario()) {
        <form class="card form-publicacion" (ngSubmit)="crear()">
          <h2>Crear publicación</h2>

          <label>
            Título
            <input type="text" [(ngModel)]="titulo" name="titulo" />
          </label>

          <label>
            Mensaje
            <textarea rows="4" [(ngModel)]="mensaje" name="mensaje"></textarea>
          </label>

          <button type="submit" class="btn btn-primario" [disabled]="enviando()">
            {{ enviando() ? 'Publicando...' : 'Publicar' }}
          </button>
        </form>
      }

      <div class="ordenamiento">
        <label>
          Ordenar por
          <select [(ngModel)]="orden" (ngModelChange)="cambiarOrden()" name="orden">
            <option value="fecha">Fecha</option>
            <option value="likes">Me gusta</option>
          </select>
        </label>
      </div>

      @if (cargando()) {
        <div class="card vacio">
          <p class="texto-suave">Cargando publicaciones...</p>
        </div>
      } @else if (publicaciones().length === 0) {
        <div class="card vacio">
          <div class="icono" aria-hidden="true">✨</div>
          <h2>Todavía no hay publicaciones</h2>
          <p class="texto-suave">
            Muy pronto vas a poder ver lo que comparte la comunidad y publicar lo tuyo.
          </p>
          @if (usuario()) {
            <a class="btn btn-borde" routerLink="/perfil">Ir a mi perfil</a>
          } @else {
            <a class="btn btn-primario" routerLink="/login">Ingresar</a>
          }
        </div>
      } @else {
        <div class="lista">
          @for (publicacion of publicaciones(); track publicacion._id || publicacion.titulo) {
            <article class="card publicacion">
              <header class="publicacion-header">
                <div class="usuario">
                  <span class="circulo">U</span>
                  <strong>Usuario</strong>
                </div>
                <span class="fecha">{{ publicacion.createdAt ? formatDate(publicacion.createdAt) : 'Ahora' }}</span>
              </header>

              <h2>{{ publicacion.titulo }}</h2>
              <p>{{ publicacion.mensaje }}</p>

              @if (publicacion.imagen) {
                <img class="imagen" [src]="publicacion.imagen" [alt]="publicacion.titulo" />
              }

              @if (esPropia(publicacion)) {
                <button type="button" class="btn btn-borde" (click)="eliminar(publicacion)">
                  Eliminar
                </button>
              }

              <button type="button" class="btn btn-borde" (click)="toggleLike(publicacion)">
                {{ yaLeDioLike(publicacion) ? 'Quitar me gusta' : 'Me gusta' }}
                ({{ publicacion.likes?.length ?? 0 }})
              </button>
            </article>
          }
        </div>

        <div class="acciones">
          <button class="btn btn-borde" type="button" (click)="cargarMas()" [disabled]="cargandoMas()">
            {{ cargandoMas() ? 'Cargando...' : 'Cargar más' }}
          </button>
        </div>
      }
    </section>
  `,
  styles: `
    .pagina { max-width: 52rem; margin: 0 auto; padding: var(--esp-6) 0; }
    .encabezado { margin-bottom: var(--esp-5); }
    .ordenamiento { margin: var(--esp-4) 0; }
    h1 { font-size: var(--texto-xl); }
    .form-publicacion {
      display: grid;
      gap: var(--esp-3);
      margin-bottom: var(--esp-5);
      padding: var(--esp-5);
    }
    .form-publicacion h2 { margin: 0; font-size: var(--texto-lg); }
    label { display: grid; gap: var(--esp-2); font-weight: 700; }
    input, textarea {
      width: 100%;
      padding: var(--esp-3);
      border: 1px solid var(--color-borde);
      border-radius: var(--radio-md);
      font: inherit;
    }
    .lista { display: grid; gap: var(--esp-4); }
    .publicacion { padding: var(--esp-5); }
    .publicacion-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--esp-3);
      margin-bottom: var(--esp-3);
    }
    .usuario {
      display: flex;
      align-items: center;
      gap: var(--esp-2);
      font-size: var(--texto-sm);
    }
    .circulo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2rem;
      height: 2rem;
      border-radius: 50%;
      background: var(--color-fondo-suave);
      color: var(--color-primario);
      font-size: var(--texto-xs);
      font-weight: 800;
    }
    .fecha { font-size: var(--texto-xs); color: var(--color-texto-suave); }
    .publicacion h2 { margin: 0 0 var(--esp-2); font-size: var(--texto-lg); }
    .publicacion p { line-height: 1.6; margin: 0; white-space: pre-wrap; }
    .imagen {
      width: 100%;
      max-height: 22rem;
      object-fit: cover;
      margin-top: var(--esp-4);
      border-radius: var(--radio-md);
    }
    .vacio {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--esp-3);
      padding: var(--esp-7) var(--esp-5);
      text-align: center;
    }
    .icono {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 4rem;
      height: 4rem;
      border-radius: 50%;
      background: var(--color-fondo-suave);
      font-size: var(--texto-xl);
    }
    .acciones { display: flex; justify-content: center; margin-top: var(--esp-5); }
  `,
})
export class Publicaciones implements OnInit {
  private readonly api = inject(PublicacionesApi);
  protected readonly usuario = inject(SesionService).usuario;

  protected readonly publicaciones = signal<Publicacion[]>([]);
  protected readonly cargando = signal(false);
  protected readonly cargandoMas = signal(false);
  protected readonly enviando = signal(false);

  protected titulo = '';
  protected mensaje = '';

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
      this.offset += this.limit;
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
        usuarioId: u._id ?? u.correo,
      });
      this.titulo = '';
      this.mensaje = '';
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

    const actualizada = await this.api.toggleLike(id, userId);
    this.publicaciones.update((lista) =>
      lista.map((item) => item._id === id ? actualizada : item),
    );
  }

  protected esPropia(publicacion: Publicacion): boolean {
    const u = this.usuario();
    return !!u && (publicacion.usuarioId === u._id || publicacion.usuarioId === u.correo);
  }

  protected async eliminar(publicacion: Publicacion): Promise<void> {
    const u = this.usuario();
    const id = publicacion._id;
    const usuarioId = u?._id ?? u?.correo;
    if (!id || !usuarioId) return;

    await this.api.eliminar(id, usuarioId);
    this.publicaciones.update((lista) => lista.filter((item) => item._id !== id));
  }

  protected formatDate(value: string): string {
    return new Date(value).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
}
