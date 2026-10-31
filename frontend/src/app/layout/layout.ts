import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SesionService } from '../core/sesion-service';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app">
      <aside class="sidebar">
        <a class="logo" routerLink="/publicaciones" aria-label="mate, ir al inicio">
          mate
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
               stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
            <path d="M14 10l3-6M18 13l5-3M9 7l1-5" />
          </svg>
        </a>

        <nav class="menu">
          <a class="item" routerLink="/publicaciones" routerLinkActive="activo">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
                 stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />
            </svg>
            <span>Inicio</span>
          </a>
          <a class="item" routerLink="/perfil" routerLinkActive="activo">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
                 stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
            <span>Mi Perfil</span>
          </a>

          @if (sesion.logueado()) {
            <button class="item salir" type="button" (click)="cerrarSesion()">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
                   stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4M16 17l5-5-5-5M21 12H9" />
              </svg>
              <span>Cerrar sesión</span>
            </button>
          } @else {
            <a class="item" routerLink="/login" routerLinkActive="activo">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
                   stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M15 3h4a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3" />
              </svg>
              <span>Ingresar</span>
            </a>
            <a class="item" routerLink="/registro" routerLinkActive="activo">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
                   stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="9" cy="8" r="4" />
                <path d="M1 21a8 8 0 0 1 16 0M19 8v6M16 11h6" />
              </svg>
              <span>Registrarse</span>
            </a>
          }
        </nav>

        <p class="lema">Conectá, compartí, disfrutá ♡</p>
      </aside>

      <main class="contenido">
        <router-outlet />
      </main>

      <nav class="barra-inferior" aria-label="Navegación principal">
        <a routerLink="/publicaciones" routerLinkActive="activo">Inicio</a>
        <a routerLink="/perfil" routerLinkActive="activo">Mi Perfil</a>
        @if (sesion.logueado()) {
          <button type="button" (click)="cerrarSesion()">Salir</button>
        } @else {
          <a routerLink="/login" routerLinkActive="activo">Ingresar</a>
        }
      </nav>
    </div>
  `,
  styles: `
    .app {
      display: grid;
      grid-template-columns: var(--ancho-sidebar) 1fr;
      min-height: 100vh;
    }
    .sidebar {
      position: sticky;
      top: 0;
      height: 100vh;
      display: flex;
      flex-direction: column;
      gap: var(--esp-5);
      padding: var(--esp-5) var(--esp-4);
      background: linear-gradient(180deg, var(--color-fondo) 55%, var(--color-fondo-suave) 100%);
      border-right: 1px solid var(--color-borde);
    }
    .logo {
      display: flex;
      align-items: flex-start;
      gap: 2px;
      padding-left: var(--esp-3);
      font-size: 2.4rem;
      font-weight: 800;
      letter-spacing: -1px;
      color: var(--color-primario);
    }
    .menu { display: flex; flex-direction: column; gap: var(--esp-1); }
    .item {
      display: flex;
      align-items: center;
      gap: var(--esp-3);
      padding: var(--esp-3) var(--esp-4);
      font-family: inherit;
      font-size: var(--texto-base);
      font-weight: 600;
      color: var(--color-texto);
      background: transparent;
      border: 0;
      border-radius: var(--radio-md);
      cursor: pointer;
      text-align: left;
      transition: background 0.15s, color 0.15s;
    }
    .item:hover { background: var(--color-fondo-suave); color: var(--color-texto); }
    .item.activo { background: var(--color-primario); color: #fff; }
    .salir { margin-top: var(--esp-3); color: var(--color-texto-suave); }
    .lema {
      margin-top: auto;
      padding: var(--esp-4);
      font-size: var(--texto-lg);
      font-style: italic;
      font-weight: 700;
      line-height: 1.3;
      color: var(--color-primario);
      background: var(--color-primario-claro);
      border-radius: 60% 40% 55% 45% / 50% 55% 45% 50%;
    }
    .contenido {
      min-width: 0;
      padding: var(--esp-5);
    }
    .barra-inferior { display: none; }

    @media (max-width: 1024px) {
      .app { grid-template-columns: 5rem 1fr; }
      .sidebar { align-items: center; padding-inline: var(--esp-2); }
      .logo { padding: 0; font-size: 1.6rem; }
      .logo svg { display: none; }
      .item { justify-content: center; padding: var(--esp-3); }
      .item span { display: none; }
      .lema { display: none; }
    }

    @media (max-width: 720px) {
      .app { grid-template-columns: 1fr; }
      .sidebar { display: none; }
      .contenido {
        padding: var(--esp-4);
        padding-bottom: calc(var(--alto-barra-inferior) + var(--esp-4));
      }
      .barra-inferior {
        position: fixed;
        inset: auto 0 0 0;
        z-index: 50;
        height: var(--alto-barra-inferior);
        display: flex;
        justify-content: space-around;
        align-items: center;
        background: var(--color-superficie);
        border-top: 1px solid var(--color-borde);
        box-shadow: 0 -4px 16px rgba(120, 70, 40, 0.08);
      }
      .barra-inferior a,
      .barra-inferior button {
        flex: 1;
        padding: var(--esp-3);
        font-family: inherit;
        font-size: var(--texto-sm);
        font-weight: 700;
        text-align: center;
        color: var(--color-texto-suave);
        background: transparent;
        border: 0;
        cursor: pointer;
      }
      .barra-inferior a.activo { color: var(--color-primario); }
    }
  `,
})
export class Layout {
  protected readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  protected cerrarSesion(): void {
    this.sesion.cerrar();
    this.router.navigate(['/login']);
  }
}
