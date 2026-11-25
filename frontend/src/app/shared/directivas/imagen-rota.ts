/*
  appImagenRota (imagen de relleno si falla)
  - Se pone solo en las <img>.
  - Escucha el evento error de la imagen, que salta cuando no se puede cargar.
  - Cuando salta, cambia la imagen por un dibujito gris de persona.
  - Antes de cambiarla, verifica que no sea ya la imagen de relleno, para no entrar en un bucle infinito.
*/

import { Directive, ElementRef, inject } from '@angular/core';

const IMAGEN_POR_DEFECTO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
      '<rect width="100" height="100" fill="#d9d9d9"/>' +
      '<circle cx="50" cy="38" r="16" fill="#a8a8a8"/>' +
      '<path d="M18 92a32 32 0 0 1 64 0z" fill="#a8a8a8"/>' +
      '</svg>',
  );

// Si la imagen no se puede cargar, muestra una imagen de relleno en su lugar.
@Directive({
  selector: 'img[appImagenRota]',
  host: { '(error)': 'alFallar()' },
})
export class ImagenRota {
  private readonly imagen = inject<ElementRef<HTMLImageElement>>(ElementRef);

  alFallar(): void {
    const elemento = this.imagen.nativeElement;
    // Evita un bucle si la imagen de relleno también fallara.
    if (elemento.src !== IMAGEN_POR_DEFECTO) {
      elemento.src = IMAGEN_POR_DEFECTO;
    }
  }
}
