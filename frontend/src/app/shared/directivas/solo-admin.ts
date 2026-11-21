import {
  Directive,
  EmbeddedViewRef,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
} from '@angular/core';
import { SesionService } from '../../core/sesion-service';

// Directiva estructural: muestra el contenido solo si el usuario logueado es administrador.
// Uso: <a *appSoloAdmin routerLink="/dashboard/usuarios">Usuarios</a>
@Directive({ selector: '[appSoloAdmin]' })
export class SoloAdmin {
  private readonly plantilla = inject(TemplateRef);
  private readonly contenedor = inject(ViewContainerRef);
  private readonly sesion = inject(SesionService);
  private vista?: EmbeddedViewRef<unknown>;

  constructor() {
    effect(() => {
      if (this.sesion.esAdmin()) {
        if (!this.vista) {
          this.vista = this.contenedor.createEmbeddedView(this.plantilla);
        }
      } else {
        this.contenedor.clear();
        this.vista = undefined;
      }
    });
  }
}
