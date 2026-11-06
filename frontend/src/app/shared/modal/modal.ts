import { Component, inject } from '@angular/core';
import { ModalService } from '../../core/modal-service';

@Component({
  selector: 'app-modal',
  host: { '(document:keydown.escape)': 'modal.cerrar(false)' },
  templateUrl: './modal.html',
  styleUrl: './modal.css',
})
export class Modal {
  protected readonly modal = inject(ModalService);
}
