import { Component, input, output } from '@angular/core';
import { Publicacion } from '../../core/publicacion';

@Component({
  selector: 'app-publicacion-card',
  template: `
    <article class="card publicacion">
      <header class="publicacion-header">
        <div class="usuario">
          <span class="circulo">U</span>
          <strong>Usuario</strong>
        </div>
        <span class="fecha">{{ formatDate(publicacion().createdAt) }}</span>
      </header>

      <h2>{{ publicacion().titulo }}</h2>
      <p>{{ publicacion().mensaje }}</p>

      @if (publicacion().imagen) {
        <img
          class="imagen"
          [src]="publicacion().imagen"
          [alt]="publicacion().titulo"
        />
      }

      @if (esPropia()) {
        <button type="button" class="btn btn-borde" (click)="eliminar.emit(publicacion())">
          Eliminar
        </button>
      }

      <button type="button" class="btn btn-borde" (click)="toggleLike.emit(publicacion())">
        {{ yaLeDioLike() ? 'Quitar me gusta' : 'Me gusta' }}
        ({{ publicacion().likes?.length ?? 0 }})
      </button>
    </article>
  `,
  styles: `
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
    h2 { margin: 0 0 var(--esp-2); font-size: var(--texto-lg); }
    p { line-height: 1.6; margin: 0; white-space: pre-wrap; }
    .imagen {
      width: 100%;
      max-height: 22rem;
      object-fit: cover;
      margin-top: var(--esp-4);
      border-radius: var(--radio-md);
    }
  `,
})
export class PublicacionCard {
  readonly publicacion = input.required<Publicacion>();
  readonly esPropia = input(false);
  readonly yaLeDioLike = input(false);

  readonly eliminar = output<Publicacion>();
  readonly toggleLike = output<Publicacion>();

  protected formatDate(value?: string): string {
    return value
      ? new Date(value).toLocaleDateString('es-AR', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : 'Ahora';
  }
}
