import { Injectable, signal } from '@angular/core';

export type TipoModal = 'info' | 'exito' | 'error' | 'confirmar';

export interface ModalConfig {
  tipo: TipoModal;
  titulo: string;
  mensaje: string;
  textoAceptar?: string;
  textoCancelar?: string;
}

export interface ModalActivo extends ModalConfig {
  resolver: (aceptado: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ModalService {
  readonly modalActivo = signal<ModalActivo | null>(null);

  mostrar(config: ModalConfig): Promise<boolean> {
    // Si ya había un modal abierto, se cierra como "cancelado".
    this.modalActivo()?.resolver(false);
    return new Promise<boolean>((resolver) => {
      this.modalActivo.set({ ...config, resolver });
    });
  }

  info(titulo: string, mensaje: string): Promise<boolean> {
    return this.mostrar({ tipo: 'info', titulo, mensaje });
  }

  exito(titulo: string, mensaje: string): Promise<boolean> {
    return this.mostrar({ tipo: 'exito', titulo, mensaje });
  }

  error(titulo: string, mensaje: string): Promise<boolean> {
    return this.mostrar({ tipo: 'error', titulo, mensaje });
  }

  confirmar(
    titulo: string,
    mensaje: string,
    textoAceptar = 'Aceptar',
    textoCancelar = 'Cancelar',
  ): Promise<boolean> {
    return this.mostrar({ tipo: 'confirmar', titulo, mensaje, textoAceptar, textoCancelar });
  }

  cerrar(aceptado: boolean): void {
    const modal = this.modalActivo();
    if (!modal) return;
    this.modalActivo.set(null);
    modal.resolver(aceptado);
  }
}
