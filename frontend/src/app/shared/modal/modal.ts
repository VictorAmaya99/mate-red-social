/*
  Modal es el componente que dibuja el modal activo. No tiene lógica propia: lee el signal modalActivo de ModalService y, según lo que haya ahí, muestra la ventana. Cuando el usuario toca un botón, el fondo o Escape, le avisa al servicio con cerrar(true | false), y ahí se resuelve la promesa que había devuelto mostrar().
*/

import { Component, inject } from '@angular/core';
import { ModalService } from '../../core/modal-service';

@Component({
  selector: 'app-modal',
  host: { '(document:keydown.escape)': 'modal.cerrar(false)' }, // Es un listener global: '(document:keydown.escape)': 'modal.cerrar(false)'. Escucha la tecla Escape en todo el documento (no solo dentro del componente) y cierra el modal con false, o sea "cancelar".
  templateUrl: './modal.html',
  styleUrl: './modal.css',
})
export class Modal {
  protected readonly modal = inject(ModalService); //Inyecta el servicio como protected readonly modal. Es protected porque solo lo usa el template.
}
