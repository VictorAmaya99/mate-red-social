/*
  fechaRelativa
  - Convierte una fecha en un texto relativo: "hace un momento", "hace 5 min", "hace 2 h", "hace 3 d". Pasados 7 días muestra la fecha completa en formato argentino.
  - Es impura a propósito (pure: false). Una pipe pura solo se recalcula si cambia su valor de entrada. Como "hace 5 min" depende del reloj y no solo de la fecha, la impura se recalcula en cada ciclo de detección de cambios y el texto se mantiene al día.
- Es barata: hace una resta y unas comparaciones.
- Dónde se usa: en la tarjeta de publicación, el detalle, los comentarios y Mi Perfil.
*/

import { Pipe, PipeTransform } from '@angular/core';

const MINUTO = 60;
const HORA = 60 * MINUTO;
const DIA = 24 * HORA;

// Muestra una fecha como "hace 2 h". Es impura (como en clase) para que el texto
// se mantenga al día; es barata porque solo hace una resta y una comparación.
@Pipe({ name: 'fechaRelativa', pure: false })
export class FechaRelativa implements PipeTransform {
  transform(valor: string | Date | null | undefined): string {
    if (!valor) return 'Ahora';
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return '';

    const segundos = Math.floor((Date.now() - fecha.getTime()) / 1000);
    if (segundos < MINUTO) return 'hace un momento';
    if (segundos < HORA) return `hace ${Math.floor(segundos / MINUTO)} min`;
    if (segundos < DIA) return `hace ${Math.floor(segundos / HORA)} h`;
    if (segundos < 7 * DIA) return `hace ${Math.floor(segundos / DIA)} d`;
    return fecha.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
}
