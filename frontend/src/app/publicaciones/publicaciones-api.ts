import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Publicacion } from '../core/publicacion';
import { CompartidoCreado, PaginaCompartidas } from '../core/compartida';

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
    // Sprint 6: se suman los ordenes 'guardados' (mas guardadas) y 'compartidos' (mas compartidas).
    orden: 'fecha' | 'likes' | 'guardados' | 'compartidos' = 'fecha',
    // Sprint 6: true = solo las publicaciones que guardo el usuario del token (pantalla Guardados).
    guardadas = false,
  ): Promise<PaginaPublicaciones> {
    const params: Record<string, string | number | boolean> = { limit, offset, orden };
    if (usuarioId) params['usuarioId'] = usuarioId;
    // Solo se manda cuando es true: sin el parametro el backend lista todas, como antes.
    if (guardadas) params['guardadas'] = true;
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

  /*
    Sprint 6 - guardar(id): POST /publicaciones/:id/guardar. El usuario sale del token.
    Devuelve la publicacion actualizada (con guardados), asi la tarjeta se refresca sin pedir nada mas.
    Errores: 409 si ya la tenia guardada, 404 si no existe.
  */
  guardar(id: string): Promise<Publicacion> {
    return firstValueFrom(this.http.post<Publicacion>(`${this.url}/${id}/guardar`, {}));
  }

  // Sprint 6 - quitarGuardado(id): POST /publicaciones/:id/quitar-guardado (el enunciado pide POST). 404 si no la tenia guardada.
  quitarGuardado(id: string): Promise<Publicacion> {
    return firstValueFrom(this.http.post<Publicacion>(`${this.url}/${id}/quitar-guardado`, {}));
  }

  /*
    Sprint 6 - compartir(id, destinatarioId): POST /publicaciones/:id/compartir con body { destinatarioId }.
    Quien comparte sale del token. Errores: 400 (a uno mismo), 404 (destinatario inexistente), 409 (ya se la compartiste).
  */
  compartir(id: string, destinatarioId: string): Promise<CompartidoCreado> {
    return firstValueFrom(
      this.http.post<CompartidoCreado>(`${this.url}/${id}/compartir`, { destinatarioId }),
    );
  }

  // Sprint 6 - listarCompartidas: GET /publicaciones/compartidas. Las que le compartieron al usuario del token, con quien las compartio.
  listarCompartidas(limit = 10, offset = 0): Promise<PaginaCompartidas> {
    return firstValueFrom(
      this.http.get<PaginaCompartidas>(`${this.url}/compartidas`, { params: { limit, offset } }),
    );
  }
}
