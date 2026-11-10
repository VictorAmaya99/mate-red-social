import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { PerfilUsuario, Usuario } from '../core/usuario';

export interface DatosRegistro {
  nombre: string;
  apellido: string;
  correo: string;
  nombreUsuario: string;
  password: string;
  repetirPassword: string;
  fechaNacimiento: string;
  descripcion: string;
  perfil: PerfilUsuario;
}

export interface DatosLogin {
  identificador: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/auth`;

  registrar(datos: DatosRegistro, imagenPerfil: File | null): Promise<Usuario> {
    const formData = new FormData();
    for (const [clave, valor] of Object.entries(datos)) {
      formData.append(clave, valor);
    }
    if (imagenPerfil) {
      formData.append('imagenPerfil', imagenPerfil);
    }
    return firstValueFrom(this.http.post<Usuario>(`${this.url}/register`, formData));
  }

  login(datos: DatosLogin): Promise<Usuario> {
    return firstValueFrom(this.http.post<Usuario>(`${this.url}/login`, datos));
  }
}
