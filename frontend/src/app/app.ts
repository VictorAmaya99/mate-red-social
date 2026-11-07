import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthApi } from './auth/auth-api';
import { ContadorSesion } from './core/contador-sesion';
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
  private readonly router = inject(Router);
  protected readonly contador = inject(ContadorSesion);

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
    } catch (err) {
      // Solo un 401 invalida la sesión. Un fallo de red no debe desloguear.
      if (err instanceof HttpErrorResponse && err.status === 401) {
        this.sesion.cerrar();
        await this.router.navigate(['/login']);
      }
    } finally {
      this.cargando.set(false);
    }
  }
}
