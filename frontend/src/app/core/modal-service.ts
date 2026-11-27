/*
  es el servicio que maneja los modales de toda la app (info, éxito, error y confirmación). Cualquier componente o servicio lo inyecta, pide un modal y espera la respuesta del usuario con await. No dibuja nada: solo guarda cuál modal está activo. Lo dibuja modal.ts.

  Dónde se usa:
  - contador-sesion.ts (confirmar y error), auth-interceptor.ts (error por 401), login.ts, registro.ts y comentarios.ts (errores y éxito).
  - modal.ts lee modalActivo() y llama a cerrar().
  - app.html contiene <app-modal />.
*/

import { Injectable, signal } from '@angular/core';

// Union type: solo admite 'info', 'exito', 'error' o 'confirmar'.
export type TipoModal = 'info' | 'exito' | 'error' | 'confirmar';

// ModalConfig	Lo que se le pasa para abrir un modal: tipo, título, mensaje y, opcionalmente, los textos de los botones.
export interface ModalConfig {
  tipo: TipoModal;
  titulo: string;
  mensaje: string;
  textoAceptar?: string;
  textoCancelar?: string;
}

// ModalActivo extends ModalConfig	El modal abierto: la config más una función resolver, que cierra la promesa con true o false.
export interface ModalActivo extends ModalConfig {
  resolver: (aceptado: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ModalService {
  // modalActivo = signal<ModalActivo | null>(null)	El modal que se muestra ahora, o null si no hay ninguno. modal.ts lo lee.
  readonly modalActivo = signal<ModalActivo | null>(null);

  // mostrar(config)	Método base: abre un modal y devuelve una Promise<boolean>.
  mostrar(config: ModalConfig): Promise<boolean> {
    // Si ya había un modal abierto, se cierra como "cancelado".
    this.modalActivo()?.resolver(false);
    return new Promise<boolean>((resolver) => {
      this.modalActivo.set({ ...config, resolver });
    });
  }

  /*
    info, exito, error, confirmar:	Atajos que llaman a mostrar con el tipo correspondiente.
  */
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

  // cerrar(aceptado)	Cierra el modal y resuelve la promesa con la respuesta.
  cerrar(aceptado: boolean): void {
    const modal = this.modalActivo();
    if (!modal) return;
    this.modalActivo.set(null);
    modal.resolver(aceptado);
  }
}
