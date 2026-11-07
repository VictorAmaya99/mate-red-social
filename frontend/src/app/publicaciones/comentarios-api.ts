import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Comentario } from '../core/comentario';

export interface PaginaComentarios {
  items: Comentario[];
  total: number;
  limit: number;
  offset: number;
}

@Injectable({ providedIn: 'root' })
export class ComentariosApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/publicaciones`;

  listar(publicacionId: string, limit = 10, offset = 0): Promise<PaginaComentarios> {
    return firstValueFrom(
      this.http.get<PaginaComentarios>(`${this.url}/${publicacionId}/comentarios`, {
        params: { limit, offset },
      }),
    );
  }

  // El usuario sale del token (el interceptor agrega el Bearer).
  crear(publicacionId: string, mensaje: string): Promise<Comentario> {
    return firstValueFrom(
      this.http.post<Comentario>(`${this.url}/${publicacionId}/comentarios`, { mensaje }),
    );
  }

  editar(publicacionId: string, comentarioId: string, mensaje: string): Promise<Comentario> {
    return firstValueFrom(
      this.http.put<Comentario>(`${this.url}/${publicacionId}/comentarios/${comentarioId}`, {
        mensaje,
      }),
    );
  }
}
