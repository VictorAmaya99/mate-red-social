import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Publicacion } from '../core/publicacion';

@Injectable({ providedIn: 'root' })
export class PublicacionesApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/publicaciones`;

  listar(
    usuarioId?: string,
    limit = 10,
    offset = 0,
    orden: 'fecha' | 'likes' = 'fecha',
  ): Promise<{ items: Publicacion[]; total: number; limit: number; offset: number }> {
    const params: Record<string, string | number> = { limit, offset, orden };
    if (usuarioId) params['usuarioId'] = usuarioId;

    return firstValueFrom(
      this.http.get<{ items: Publicacion[]; total: number; limit: number; offset: number }>(
        this.url,
        { params },
      ),
    );
  }

  crear(data: {
    titulo: string;
    mensaje: string;
    imagen?: string | null;
    usuarioId: string;
  }): Promise<Publicacion> {
    return firstValueFrom(this.http.post<Publicacion>(this.url, data));
  }

  eliminar(id: string, usuarioId: string): Promise<Publicacion> {
    return firstValueFrom(
      this.http.delete<Publicacion>(`${this.url}/${id}`, { body: { usuarioId } }),
    );
  }

  agregarLike(id: string, userId: string): Promise<Publicacion> {
    return firstValueFrom(
      this.http.post<Publicacion>(`${this.url}/${id}/like`, { userId }),
    );
  }

  quitarLike(id: string, userId: string): Promise<Publicacion> {
    return firstValueFrom(
      this.http.delete<Publicacion>(`${this.url}/${id}/like`, { body: { userId } }),
    );
  }
}
