import { Pipe, PipeTransform } from '@angular/core';

// Recorta un texto largo y agrega "…" al final. Uso: {{ texto | recortar:120 }}
@Pipe({ name: 'recortar' })
export class Recortar implements PipeTransform {
  transform(texto: string | null | undefined, maximo = 100): string {
    if (!texto) return '';
    if (texto.length <= maximo) return texto;
    return texto.slice(0, maximo).trimEnd() + '…';
  }
}
