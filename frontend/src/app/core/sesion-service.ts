import { Injectable, computed, signal } from '@angular/core';
import { Usuario } from './usuario';

const CLAVE_USUARIO = 'mate_usuario';
const CLAVE_TOKEN = 'mate_token';

@Injectable({ providedIn: 'root' })
export class SesionService {
  readonly usuario = signal<Usuario | null>(this.leerUsuario());
  readonly token = signal<string | null>(this.leerToken());
  readonly logueado = computed(() => this.usuario() !== null && this.token() !== null);
  readonly esAdmin = computed(() => this.usuario()?.perfil === 'administrador');

  // Identificador del usuario logueado (id o correo).
  readonly usuarioId = computed(() => {
    const u = this.usuario();
    return u ? (u._id ?? u.correo) : null;
  });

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
