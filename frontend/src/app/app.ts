import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthApi } from './auth/auth-api';
import { SesionService } from './core/sesion-service';
import { Modal } from './shared/modal/modal';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Modal],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly cargando = signal(true);
  private readonly authApi = inject(AuthApi);
  private readonly sesion = inject(SesionService);

  async ngOnInit(): Promise<void> {
    const token = this.sesion.token();

    if (!token) {
      this.sesion.cerrar();
      this.cargando.set(false);
      return;
    }

    try {
      const usuario = await this.authApi.autorizar(token);
      this.sesion.iniciar(usuario, token);
    } catch {
      this.sesion.cerrar();
    } finally {
      this.cargando.set(false);
    }
  }
}
