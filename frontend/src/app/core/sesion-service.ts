/*
  es el servicio que maneja la sesión del lado del frontend. Guarda el token y el usuario en localStorage (para que sobrevivan a un refresh) y los expone como signals para que toda la app sepa si hay alguien logueado.

  Cómo funciona el flujo:
  - Al abrir la app: los signals se inicializan leyendo localStorage. Si había sesión, logueado() ya da true.
  - Login o registro: llaman a iniciar(usuario, token).
  - Logout, 401 o vencimiento: llaman a cerrar().
  - Como usuario y token son signals, todo lo que los lee (guards, layout, interceptor, contador) reacciona solo.

  Dónde se usa: 
  - app.ts, app.routes.ts, guards.ts, auth-interceptor.ts, contador-sesion.ts, login.ts, registro.ts, layout.ts, mi-perfil.ts, publicaciones.ts y comentarios.ts (para esPropio).
*/

import { Injectable, computed, signal } from '@angular/core';
import { Usuario } from './usuario';

// Los nombres con los que se guardan los datos en localStorage: mate_usuario y mate_token.
const CLAVE_USUARIO = 'mate_usuario';
const CLAVE_TOKEN = 'mate_token';

//@Injectable({ providedIn: 'root' }):	Una única instancia para toda la app. Todos comparten la misma sesión.
@Injectable({ providedIn: 'root' })
export class SesionService {
  readonly usuario = signal<Usuario | null>(this.leerUsuario()); // Signal con el usuario. Arranca leyendo localStorage, así al recargar la página la sesión sigue.
  readonly token = signal<string | null>(this.leerToken()); //Signal con el token. Arranca leyendo localStorage, así al recargar la página la sesión sigue.
  readonly logueado = computed(() => this.usuario() !== null && this.token() !== null); // true solo si hay usuario y token. Se recalcula solo cuando cambia alguno.
  readonly esAdmin = computed(() => this.usuario()?.perfil === 'administrador'); // true si usuario().perfil === 'administrador'. Usa ?. por si el usuario es null.

  // Identificador del usuario logueado (id o correo).
  readonly usuarioId = computed(() => {
    const u = this.usuario();
    return u ? (u._id ?? u.correo) : null;
  });

  // iniciar(: Guarda usuario y token en los signals y en localStorage. Lo llaman login y registro.
  iniciar(usuario: Usuario, token: string): void {
    this.usuario.set(usuario);
    this.token.set(token);
    try {
      localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
      localStorage.setItem(CLAVE_TOKEN, token);
    } catch {
      // Sin storage disponible: la sesión vive solo en memoria.
    }
  }

  // cerrar( : Pone los signals en null y borra localStorage. Lo llaman el interceptor, app.ts y el contador ante un 401 o vencimiento.
  cerrar(): void {
    this.usuario.set(null);
    this.token.set(null);
    try {
      localStorage.removeItem(CLAVE_USUARIO);
      localStorage.removeItem(CLAVE_TOKEN);
    } catch {
      // Nada que limpiar.
    }
  }

  /*
    leerUsuario / leerToken	Leen localStorage al crear el servicio. Si no hay nada o falla, devuelven null.

    try { ... } catch	localStorage puede no estar disponible (modo privado, por ejemplo). Si falla, la sesión vive solo en memoria y la app no se rompe.
  */
  private leerUsuario(): Usuario | null {
    try {
      const guardado = localStorage.getItem(CLAVE_USUARIO);
      return guardado ? (JSON.parse(guardado) as Usuario) : null;
    } catch {
      return null;
    }
  }

  private leerToken(): string | null {
    try {
      return localStorage.getItem(CLAVE_TOKEN);
    } catch {
      return null;
    }
  }
}
