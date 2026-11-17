import { Injectable, computed, signal } from '@angular/core';
import { Usuario } from './usuario';

const CLAVE = 'mate_usuario';

@Injectable({ providedIn: 'root' })
export class SesionService {
  readonly usuario = signal<Usuario | null>(this.leer());
  readonly logueado = computed(() => this.usuario() !== null);
  readonly esAdmin = computed(() => this.usuario()?.perfil === 'administrador');

  // Identificador del usuario que se envia al backend en esta etapa (sin token).
  // TODO Sprint 3: reemplazar por la identidad que viaja en el token.
  readonly usuarioId = computed(() => {
    const u = this.usuario();
    return u ? (u._id ?? u.correo) : null;
  });

  iniciar(usuario: Usuario): void {
    this.usuario.set(usuario);
    try {
      localStorage.setItem(CLAVE, JSON.stringify(usuario));
    } catch {
      // Sin storage disponible: la sesión vive solo en memoria.
    }
  }

  cerrar(): void {
    this.usuario.set(null);
    try {
      localStorage.removeItem(CLAVE);
    } catch {
      // Nada que limpiar.
    }
  }

  private leer(): Usuario | null {
    try {
      const guardado = localStorage.getItem(CLAVE);
      return guardado ? (JSON.parse(guardado) as Usuario) : null;
    } catch {
      return null;
    }
  }
}
