import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Usuario } from '../../core/usuario';

@Injectable({ providedIn: 'root' })
export class UsuariosApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/usuarios`;

  listar(): Promise<Usuario[]> {
    return firstValueFrom(this.http.get<Usuario[]>(this.url));
  }

  // Baja lógica: el usuario queda deshabilitado.
  deshabilitar(id: string): Promise<Usuario> {
    return firstValueFrom(this.http.delete<Usuario>(`${this.url}/${id}`));
  }

  // Alta lógica: rehabilita a un usuario deshabilitado.
  habilitar(id: string): Promise<Usuario> {
    return firstValueFrom(this.http.post<Usuario>(`${this.url}/${id}/habilitar`, {}));
  }
}
