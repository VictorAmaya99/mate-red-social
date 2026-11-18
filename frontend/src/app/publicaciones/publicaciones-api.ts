import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Publicacion } from '../core/publicacion';

export interface PaginaPublicaciones {
  items: Publicacion[];
  total: number;
  limit: number;
  offset: number;
}

@Injectable({ providedIn: 'root' })
export class PublicacionesApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/publicaciones`;

  listar(
    usuarioId?: string,
    limit = 10,
    offset = 0,
    orden: 'fecha' | 'likes' = 'fecha',
  ): Promise<PaginaPublicaciones> {
    const params: Record<string, string | number> = { limit, offset, orden };
    if (usuarioId) params['usuarioId'] = usuarioId;
    return firstValueFrom(this.http.get<PaginaPublicaciones>(this.url, { params }));
  }

  // El usuario sale del token (el interceptor agrega el Bearer).
  crear(data: { titulo: string; mensaje: string; imagen?: string | null }): Promise<Publicacion> {
    return firstValueFrom(this.http.post<Publicacion>(this.url, data));
  }

  obtener(id: string): Promise<Publicacion> {
    return firstValueFrom(this.http.get<Publicacion>(`${this.url}/${id}`));
  }

  eliminar(id: string): Promise<Publicacion> {
    return firstValueFrom(this.http.delete<Publicacion>(`${this.url}/${id}`));
  }

  agregarLike(id: string): Promise<Publicacion> {
    return firstValueFrom(this.http.post<Publicacion>(`${this.url}/${id}/like`, {}));
  }

  quitarLike(id: string): Promise<Publicacion> {
    return firstValueFrom(this.http.delete<Publicacion>(`${this.url}/${id}/like`));
  }
}
