import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ModalService } from '../../core/modal-service';
import { Usuario } from '../../core/usuario';
import { EtiquetaPerfil } from '../../shared/pipes/etiqueta-perfil';
import { Highlight } from '../../shared/directivas/highlight';
import { ImagenRota } from '../../shared/directivas/imagen-rota';
import { UsuarioAlta } from './usuario-alta';
import { UsuariosApi } from './usuarios-api';

@Component({
  selector: 'app-dashboard-usuarios',
  imports: [UsuarioAlta, EtiquetaPerfil, Highlight, ImagenRota],
  templateUrl: './dashboard-usuarios.html',
  styleUrl: './dashboard-usuarios.css',
})
export class DashboardUsuarios implements OnInit {
  private readonly api = inject(UsuariosApi);
  private readonly modal = inject(ModalService);

  protected readonly usuarios = signal<Usuario[]>([]);
  protected readonly cargando = signal(false);
  protected readonly mostrandoAlta = signal(false);

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  private async cargar(): Promise<void> {
    this.cargando.set(true);
    try {
      this.usuarios.set(await this.api.listar());
    } catch (err) {
      await this.avisarError(err, 'No se pudo cargar el listado');
    } finally {
      this.cargando.set(false);
    }
  }

  protected async alCrear(): Promise<void> {
    this.mostrandoAlta.set(false);
    await this.cargar();
  }

  protected inicial(usuario: Usuario): string {
    return (usuario.nombre.trim()[0] ?? '?').toUpperCase();
  }

  // Metodo que cambia el estado del usuario entre habilitado y deshabilitado
  // La función primero mira el estado actual: deshabilitar = usuario.habilitado. Si está habilitado, la acción es deshabilitarlo, y si no, habilitarlo.
  protected async cambiarEstado(usuario: Usuario): Promise<void> {
    const deshabilitar = usuario.habilitado;
    const nombre = `${usuario.nombre} ${usuario.apellido} (${usuario.nombreUsuario})`;

    const confirmado = await this.modal.confirmar(
      deshabilitar ? 'Deshabilitar usuario' : 'Habilitar usuario',
      deshabilitar
        ? `Vas a deshabilitar a ${nombre}. No va a poder ingresar hasta que lo vuelvas a habilitar.`
        : `Vas a habilitar a ${nombre}. Va a poder ingresar nuevamente.`,
      deshabilitar ? 'Deshabilitar' : 'Habilitar',
    );
    if (!confirmado) return;

    try {
      const actualizado = deshabilitar
        ? await this.api.deshabilitar(usuario._id)
        : await this.api.habilitar(usuario._id);
      this.usuarios.update((lista) =>
        lista.map((item) => (item._id === actualizado._id ? actualizado : item)),
      );
    } catch (err) {
      await this.avisarError(err, 'No se pudo completar la acción');
    }
  }

  private async avisarError(err: unknown, titulo: string): Promise<void> {
    // El 401 lo maneja el interceptor (cierra sesión y avisa).
    if (err instanceof HttpErrorResponse && err.status === 401) return;
    await this.modal.error(titulo, this.mensajeDeError(err));
  }

  private mensajeDeError(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) return 'No se pudo conectar con el servidor. Intentá de nuevo.';
      if (typeof err.error?.message === 'string') return err.error.message;
    }
    return 'Ocurrió un error inesperado. Intentá de nuevo.';
  }
}
