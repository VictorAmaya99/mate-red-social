import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SesionService } from '../core/sesion-service';
import { SoloAdmin } from '../shared/directivas/solo-admin';
import { ModalCompartir } from '../shared/modal-compartir/modal-compartir';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, SoloAdmin, ModalCompartir],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  protected readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  protected cerrarSesion(): void {
    this.sesion.cerrar();
    this.router.navigate(['/login']);
  }
}
