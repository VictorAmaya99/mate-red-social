/*
  es el servicio del frontend que habla con el backend para los comentarios. Tiene tres métodos (listar, crear, editar), uno por cada endpoint del ComentariosController. Los componentes no usan HttpClient directamente: le piden todo a este servicio.

  Dónde se usa:
  - Solo lo usa comentarios.ts (y mi-perfil.ts, que lo reutiliza después de la corrección del profesor para traer los últimos 3 comentarios).
  - Consume las rutas de comentarios.controller.ts.
*/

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

@Injectable({ providedIn: 'root' }) //una única instancia para toda la app, disponible sin registrarla en ningún módulo.
export class ComentariosApi {
  private readonly http = inject(HttpClient); //obtiene el cliente HTTP con inject(), sin constructor.
  private readonly url = `${environment.apiUrl}/publicaciones`; //la base de la URL. La dirección del backend sale de environment, así cambia entre desarrollo y producción sin tocar el código.

  /*
    listar(publicacionId, limit = 10, offset = 0): GET /publicaciones/:id/comentarios. Manda limit y offset como query params (?limit=10&offset=0). Los valores por defecto son 10 y 0.
  */
  listar(publicacionId: string, limit = 10, offset = 0): Promise<PaginaComentarios> {
    // firstValueFrom(...): HttpClient devuelve un Observable. Esta función de RxJS toma el primer valor y lo convierte en una Promise, para poder usar await en el componente.
    return firstValueFrom(
      // PaginaComentarios: interfaz que tipa la respuesta del listado: { items, total, limit, offset }, igual a lo que devuelve ComentariosService.listar.
      this.http.get<PaginaComentarios>(`${this.url}/${publicacionId}/comentarios`, {
        params: { limit, offset },
      }),
    );
  }

  /*
    crear(publicacionId, mensaje): POST con { mensaje } en el body. No manda el usuario: sale del token, como vimos con req.user.id.
  */ 
  crear(publicacionId: string, mensaje: string): Promise<Comentario> {
    return firstValueFrom(
      this.http.post<Comentario>(`${this.url}/${publicacionId}/comentarios`, { mensaje }),
    );
  }

  /*
    editar(publicacionId, comentarioId, mensaje): PUT /publicaciones/:id/comentarios/:comentarioId con { mensaje }.
  */
  editar(publicacionId: string, comentarioId: string, mensaje: string): Promise<Comentario> {
    return firstValueFrom(
      this.http.put<Comentario>(`${this.url}/${publicacionId}/comentarios/${comentarioId}`, {
        mensaje,
      }),
    );
  }
}
