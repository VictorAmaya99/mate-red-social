import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DatosRegistro } from '../../auth/auth-api';
import { Usuario } from '../../core/usuario';

@Injectable({ providedIn: 'root' })
export class UsuariosApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/usuarios`;

  listar(): Promise<Usuario[]> {
    return firstValueFrom(this.http.get<Usuario[]>(this.url));
  }

  // Alta hecha por el administrador: mismos datos que el registro, con el perfil elegido.
  crear(datos: DatosRegistro, imagenPerfil: File | null): Promise<Usuario> {
    const formData = new FormData();
    for (const [clave, valor] of Object.entries(datos)) {
      formData.append(clave, valor);
    }
    if (imagenPerfil) {
      formData.append('imagenPerfil', imagenPerfil);
    }
    return firstValueFrom(this.http.post<Usuario>(this.url, formData));
  }

  // Baja lógica: el usuario queda deshabilitado.
  // deshabilitar(id) hace un DELETE /usuarios/:id.
  deshabilitar(id: string): Promise<Usuario> {
    return firstValueFrom(this.http.delete<Usuario>(`${this.url}/${id}`));
  }

  // Alta lógica: rehabilita a un usuario deshabilitado.
  // habilitar(id) hace un POST /usuarios/:id/habilitar.
  habilitar(id: string): Promise<Usuario> {
    return firstValueFrom(this.http.post<Usuario>(`${this.url}/${id}/habilitar`, {}));
  }
}
