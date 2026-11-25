/*
  appHighlight (resalta al pasar el mouse)
  
  - Se usa en cualquier elemento, por ejemplo <li appHighlight>.
  - Tiene un signal hovering que arranca en false.
  - Cuando el mouse entra, hovering pasa a true y el fondo se pinta.
  - Cuando el mouse sale, vuelve a false y el fondo vuelve a la normalidad.
  - Si le pasás un color (appHighlight="#125E42"), usa ese. Si no, usa un gris suave.
*/

import { Directive, input, signal } from '@angular/core';

// Resalta el elemento al pasar el mouse. Uso: <li appHighlight="#125E42">...</li>
@Directive({
  selector: '[appHighlight]',
  host: {
    '[style.backgroundColor]': 'hovering() ? (appHighlight() || "rgba(128, 128, 128, 0.15)") : null',
    '(mouseenter)': 'hovering.set(true)',
    '(mouseleave)': 'hovering.set(false)',
  },
})
export class Highlight {
  readonly appHighlight = input('');
  readonly hovering = signal(false);
}
