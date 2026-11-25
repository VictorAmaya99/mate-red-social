/*
  es el servicio del frontend que habla con /auth del backend. Tiene cuatro métodos, uno por cada endpoint del AutenticacionController. Los componentes no usan HttpClient directamente: le piden todo a este servicio.

  Dónde se usa
  - login.ts (login), registro.ts (registrar), app.ts (autorizar al iniciar) y contador-sesion.ts (refrescar).
  - Consume las rutas de autenticacion.controller.ts.

*/

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { PerfilUsuario, Usuario } from '../core/usuario';

//forma del formulario de registro. perfil es del tipo PerfilUsuario (el rol: usuario o administrador):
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

//@Injectable({ providedIn: 'root' })	Una única instancia para toda la app, sin registrarla en ningún módulo.
@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient); // Obtiene el cliente HTTP con inject(), sin constructor.
  private readonly url = `${environment.apiUrl}/auth`; // Base de la URL. La dirección del backend sale de environment.

  /*
    registrar(datos, imagenPerfil): POST /auth/register. Arma un FormData recorriendo los datos con Object.entries y los agrega uno por uno. Usa FormData en vez de JSON porque el endpoint puede recibir un archivo. El if (imagenPerfil) y el formData.append('imagenPerfil', ...)
  */
  registrar(datos: DatosRegistro, imagenPerfil: File | null): Promise<RespuestaLogin> {
    const formData = new FormData();
    for (const [clave, valor] of Object.entries(datos)) {
      formData.append(clave, valor);
    }
    if (imagenPerfil) {
      formData.append('imagenPerfil', imagenPerfil);
    }
    // firstValueFrom(:	Convierte el Observable de HttpClient en Promise, para usar await.
    return firstValueFrom(this.http.post<RespuestaLogin>(`${this.url}/register`, formData));
  }

  /*
    login(datos): POST /auth/login con { identificador, password }. Devuelve { access_token, usuario }.
  */
  login(datos: DatosLogin): Promise<RespuestaLogin> {
    return firstValueFrom(
      this.http.post<RespuestaLogin>(`${this.url}/login`, datos),
    );
  }

  /* 
    autorizar(token): POST /auth/autorizar. Crea el header Authorization: Bearer <token> y lo manda. Recibe el token como parámetro porque se usa al iniciar la app, cuando se valida el token guardado. Devuelve los datos del usuario (Usuario) o un 401.
  */
  autorizar(token: string): Promise<Usuario> {
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    return firstValueFrom(
      this.http.post<Usuario>(`${this.url}/autorizar`, {}, { headers }),
    );
  }

  /*
    refrescar(token): POST /auth/refrescar, también con el header Bearer. Devuelve { access_token }, el token nuevo con 15 minutos de vida.
  */
  refrescar(token: string): Promise<{ access_token: string }> {
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    return firstValueFrom(
      this.http.post<{ access_token: string }>(`${this.url}/refrescar`, {}, { headers }),
    );
  }
}
