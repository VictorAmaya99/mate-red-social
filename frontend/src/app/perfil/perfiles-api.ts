/*
  Servicio que habla con el endpoint de perfiles públicos del backend (GET /perfiles/:id en perfiles.controller.ts).
  Es el único lugar del frontend que conoce esa URL.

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
  */
  obtener(id: string): Promise<PerfilPublico> {
    return firstValueFrom(this.http.get<PerfilPublico>(`${this.url}/${id}`));
  }
}
