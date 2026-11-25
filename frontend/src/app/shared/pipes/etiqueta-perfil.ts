/*
  Convierte el perfil guardado en la etiqueta para mostrar: administrador → "Administrador", usuario → "Usuario". Si llega otra cosa o nada, devuelve texto vacío.
  
  Dónde se usa: en el listado de usuarios del dashboard (u.perfil | etiquetaPerfil).
*/

import { Pipe, PipeTransform } from '@angular/core';

// Convierte el perfil guardado ("administrador") en la etiqueta que se muestra.
@Pipe({ name: 'etiquetaPerfil' })
export class EtiquetaPerfil implements PipeTransform {
  transform(perfil: string | null | undefined): string {
    switch (perfil) {
      case 'administrador':
        return 'Administrador';
      case 'usuario':
        return 'Usuario';
      default:
        return '';
    }
  }
}
