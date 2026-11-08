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
