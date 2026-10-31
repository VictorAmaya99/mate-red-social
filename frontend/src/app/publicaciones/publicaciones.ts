import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SesionService } from '../core/sesion-service';

@Component({
  selector: 'app-publicaciones',
  imports: [RouterLink],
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
    </section>
  `,
  styles: `
    .pagina { max-width: 40rem; margin: 0 auto; padding: var(--esp-6) 0; }
    .encabezado { margin-bottom: var(--esp-5); }
    h1 { font-size: var(--texto-xl); }
    .vacio {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--esp-3);
      padding: var(--esp-7) var(--esp-5);
      text-align: center;
    }
    .vacio h2 { font-size: var(--texto-lg); }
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
  `,
})
export class Publicaciones {
  protected readonly usuario = inject(SesionService).usuario;
}
