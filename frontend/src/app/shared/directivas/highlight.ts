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
