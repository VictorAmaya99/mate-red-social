import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SesionService } from '../core/sesion-service';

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
        </div>
      } @else {
        <div class="card tarjeta vacio">
          <h1>Mi perfil</h1>
          <p class="texto-suave">Ingresá a tu cuenta para ver tu perfil.</p>
          <a class="btn btn-primario" routerLink="/login">Ingresar</a>
        </div>
      }
    </section>
  `,
  styles: `
    .pagina { display: flex; justify-content: center; padding: var(--esp-6) 0; }
    .tarjeta { width: 100%; max-width: 38rem; padding: var(--esp-6) var(--esp-5); }
    .cabecera { display: flex; align-items: center; gap: var(--esp-5); }
    h1 { font-size: var(--texto-xl); }
    .iniciales {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--texto-xl);
      font-weight: 800;
      color: var(--color-primario);
      text-transform: uppercase;
    }
    .etiqueta {
      display: inline-block;
      margin-top: var(--esp-2);
      padding: var(--esp-1) var(--esp-3);
      border-radius: var(--radio-pildora);
      background: var(--color-fondo-suave);
      color: var(--color-primario);
      font-size: var(--texto-xs);
      font-weight: 700;
    }
    .descripcion { margin: var(--esp-5) 0; line-height: 1.6; }
    .datos { display: grid; grid-template-columns: 1fr 1fr; gap: var(--esp-4); margin: 0; }
    dt { font-size: var(--texto-xs); color: var(--color-texto-suave); font-weight: 700; }
    dd { margin: var(--esp-1) 0 0; word-break: break-word; }
    .vacio { display: flex; flex-direction: column; align-items: center; gap: var(--esp-4); text-align: center; }
    @media (max-width: 720px) {
      .cabecera { flex-direction: column; text-align: center; }
      .datos { grid-template-columns: 1fr; }
    }
  `,
})
export class MiPerfil {
  protected readonly usuario = inject(SesionService).usuario;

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
}
