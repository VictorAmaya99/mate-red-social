/*
  Se escribe con asterisco: <a *appSoloAdmin ...>.
  - Un effect mira sesion.esAdmin(). Si es admin, crea el elemento en pantalla. Si no, lo saca.
  - La diferencia con appHighlight y appImagenRota es que esas cambian cómo se ve o se comporta el elemento. Esta decide si el elemento existe o no.
  - Se usa en el menú (layout.html).
*/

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
