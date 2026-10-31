import { Component, inject } from '@angular/core';
import { ModalService } from '../../core/modal-service';

@Component({
  selector: 'app-modal',
  host: { '(document:keydown.escape)': 'modal.cerrar(false)' },
  template: `
    @if (modal.modalActivo(); as m) {
      <div class="fondo" (click)="modal.cerrar(false)">
        <div
          class="ventana"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-titulo"
          (click)="$event.stopPropagation()"
        >
          <div class="icono" [class]="'icono ' + m.tipo">
            @switch (m.tipo) {
              @case ('exito') { ✓ }
              @case ('error') { ✕ }
              @case ('confirmar') { ? }
              @default { i }
            }
          </div>
          <h2 id="modal-titulo">{{ m.titulo }}</h2>
          <p class="mensaje">{{ m.mensaje }}</p>
          <div class="acciones">
            @if (m.tipo === 'confirmar') {
              <button class="btn btn-borde" type="button" (click)="modal.cerrar(false)">
                {{ m.textoCancelar }}
              </button>
              <button class="btn btn-primario" type="button" (click)="modal.cerrar(true)">
                {{ m.textoAceptar }}
              </button>
            } @else {
              <button class="btn btn-primario" type="button" (click)="modal.cerrar(true)">
                Entendido
              </button>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .fondo {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--esp-4);
      background: rgba(74, 46, 34, 0.5);
      animation: aparecer 0.15s ease-out;
    }
    .ventana {
      width: 100%;
      max-width: 26rem;
      padding: var(--esp-6) var(--esp-5) var(--esp-5);
      text-align: center;
      background: var(--color-superficie);
      border-radius: var(--radio-lg);
      box-shadow: var(--sombra-media);
    }
    .icono {
      width: 3.5rem;
      height: 3.5rem;
      margin: 0 auto var(--esp-4);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.6rem;
      font-weight: 800;
      color: #fff;
      border-radius: 50%;
      background: var(--color-primario);
    }
    .icono.exito { background: var(--color-exito); }
    .icono.error { background: var(--color-error); }
    .icono.confirmar { background: var(--color-acento); color: var(--color-texto); }
    h2 { font-size: var(--texto-lg); margin-bottom: var(--esp-2); }
    .mensaje { color: var(--color-texto-suave); margin-bottom: var(--esp-5); }
    .acciones { display: flex; gap: var(--esp-3); justify-content: center; flex-wrap: wrap; }
    .acciones .btn { min-width: 8rem; }
    @keyframes aparecer { from { opacity: 0; } to { opacity: 1; } }
  `,
})
export class Modal {
  protected readonly modal = inject(ModalService);
}
