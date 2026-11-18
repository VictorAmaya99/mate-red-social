import { HttpClient, HttpHeaders } from '@angular/common/http';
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

export interface RespuestaLogin {
  access_token: string;
  usuario: Usuario;
}

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/auth`;

  registrar(datos: DatosRegistro, imagenPerfil: File | null): Promise<RespuestaLogin> {
    const formData = new FormData();
    for (const [clave, valor] of Object.entries(datos)) {
      formData.append(clave, valor);
    }
    if (imagenPerfil) {
      formData.append('imagenPerfil', imagenPerfil);
    }
    return firstValueFrom(this.http.post<RespuestaLogin>(`${this.url}/register`, formData));
  }

  login(datos: DatosLogin): Promise<RespuestaLogin> {
    return firstValueFrom(
      this.http.post<RespuestaLogin>(`${this.url}/login`, datos),
    );
  }

  autorizar(token: string): Promise<Usuario> {
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    return firstValueFrom(
      this.http.post<Usuario>(`${this.url}/autorizar`, {}, { headers }),
    );
  }

  refrescar(token: string): Promise<{ access_token: string }> {
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    return firstValueFrom(
      this.http.post<{ access_token: string }>(`${this.url}/refrescar`, {}, { headers }),
    );
  }
}
