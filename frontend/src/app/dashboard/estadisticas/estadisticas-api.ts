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

// forma de GET /estadisticas/ingresos-por-usuario. Cuántas veces ingresó (login) cada usuario.
export interface IngresosPorUsuario {
  usuarioId: string;
  nombreUsuario: string;
  cantidad: number;
}

// forma de GET /estadisticas/visitas-a-mi-perfil y /likes-por-dia. Una cantidad por cada día del lapso.
export interface CantidadPorDia {
  fecha: string; // AAAA-MM-DD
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

  // GET /estadisticas/ingresos-por-usuario. Cantidad de ingresos (logins) por usuario en el lapso.
  ingresosPorUsuario(desde: string, hasta: string): Promise<IngresosPorUsuario[]> {
    return firstValueFrom(
      this.http.get<IngresosPorUsuario[]>(`${this.url}/ingresos-por-usuario`, {
        params: this.rango(desde, hasta),
      }),
    );
  }

  // GET /estadisticas/visitas-a-mi-perfil. Visitas por día al perfil (el backend toma el id del token, por eso acá no se manda ningún id).
  // El pedido del gráfico.
  visitasAMiPerfil(desde: string, hasta: string): Promise<CantidadPorDia[]> {
    return firstValueFrom(
      this.http.get<CantidadPorDia[]>(`${this.url}/visitas-a-mi-perfil`, {
        params: this.rango(desde, hasta),
      }),
    );
  }

  // GET /estadisticas/likes-por-dia. Cantidad de me gusta otorgados por día en el lapso.
  // Usa la interface cantidad por día.
  // El pedido al gráfico
  likesPorDia(desde: string, hasta: string): Promise<CantidadPorDia[]> {
    return firstValueFrom(
      this.http.get<CantidadPorDia[]>(`${this.url}/likes-por-dia`, {
        params: this.rango(desde, hasta),
      }),
    );
  }
}
