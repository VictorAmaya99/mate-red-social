import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SesionService } from '../core/sesion-service';

@Component({
  selector: 'app-mi-perfil',
  imports: [RouterLink],
  templateUrl: './mi-perfil.html',
  styleUrl: './mi-perfil.css',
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
