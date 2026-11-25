/*
  recortar (la que lleva argumento)
  Recorta un texto largo y le agrega "…" al final. El argumento es el máximo de caracteres, y si no lo pasás vale 100 por defecto.
  Uso: {{ publicacion.mensaje | recortar:140 }}. Lo que va después de los : es el argumento.
  Dónde se usa: en Mi Perfil, para el mensaje de cada publicación.
*/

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
