/*
  Cada pedido está en estadisticas-api.ts y manda desde y hasta como parámetros de la URL (HttpParams).
*/

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PublicacionesPorUsuario {
  usuarioId: string;
  nombreUsuario: string;
  cantidad: number;
}

export interface ComentariosPorDia {
  fecha: string; // AAAA-MM-DD
  cantidad: number;
}

export interface ComentariosPorPublicacion {
  publicacionId: string;
  titulo: string;
  cantidad: number;
}

@Injectable({ providedIn: 'root' })
export class EstadisticasApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/estadisticas`;

  publicacionesPorUsuario(desde: string, hasta: string): Promise<PublicacionesPorUsuario[]> {
    return firstValueFrom(
      this.http.get<PublicacionesPorUsuario[]>(`${this.url}/publicaciones-por-usuario`, {
        params: this.rango(desde, hasta),
      }),
    );
  }

  comentarios(desde: string, hasta: string): Promise<ComentariosPorDia[]> {
    return firstValueFrom(
      this.http.get<ComentariosPorDia[]>(`${this.url}/comentarios`, {
        params: this.rango(desde, hasta),
      }),
    );
  }

  comentariosPorPublicacion(desde: string, hasta: string): Promise<ComentariosPorPublicacion[]> {
    return firstValueFrom(
      this.http.get<ComentariosPorPublicacion[]>(`${this.url}/comentarios-por-publicacion`, {
        params: this.rango(desde, hasta),
      }),
    );
  }

  private rango(desde: string, hasta: string): HttpParams {
    return new HttpParams().set('desde', desde).set('hasta', hasta);
  }
}
