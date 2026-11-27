/*
  Servicio que habla con el endpoint de perfiles públicos del backend (GET /perfiles/:id).
  Es el único lugar del frontend que conoce esa URL, igual que PublicacionesApi con las publicaciones.

  Dónde se usa: lo va a inyectar la pantalla de perfil de otro usuario.
*/

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs'; // convierte el Observable de HttpClient en una Promise para usar await
import { environment } from '../../environments/environment';
import { PerfilPublico } from '../core/perfil-publico';

@Injectable({ providedIn: 'root' }) // un solo servicio compartido para toda la app
export class PerfilesApi {
  private readonly http = inject(HttpClient);
  // La base de la URL sale de environment, así cambia entre desarrollo y producción sin tocar el código.
  private readonly url = `${environment.apiUrl}/perfiles`;

  /*
    obtener(id): GET /perfiles/:id. Devuelve los datos públicos del usuario.
    El token lo agrega solo el interceptor. Efecto en el backend: si quien pide es otra persona, se guarda una
    visita a ese perfil (por eso esta petición solo se hace al abrir la pantalla, una vez).
    Si el usuario no existe el backend responde 404 y la Promise se rechaza.
  */
  obtener(id: string): Promise<PerfilPublico> {
    return firstValueFrom(this.http.get<PerfilPublico>(`${this.url}/${id}`));
  }
}
