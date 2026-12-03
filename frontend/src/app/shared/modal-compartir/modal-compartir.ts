/*
  Sprint 6 - Modal de Compartir. Al abrirse (CompartirService.abrir) pide la lista de usuarios (GET /perfiles, sin quien
  pide), deja filtrarla por texto y, al elegir a alguien, llama a POST /publicaciones/:id/compartir.
  - Exito: se cierra y avisa con el modal de exito de siempre.
  - Error (400 / 404 / 409 / conexion): se muestra con ModalService.error (sin alert) y este modal queda abierto, para
    poder elegir a otra persona. El 401 lo maneja el interceptor.
  Dónde se usa: layout.html lo monta una sola vez (<app-modal-compartir />).
*/

import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { Autor } from '../../core/autor';
import { CompartirService } from '../../core/compartir-service';
import { ModalService } from '../../core/modal-service';
import { PerfilesApi } from '../../perfil/perfiles-api';
import { PublicacionesApi } from '../../publicaciones/publicaciones-api';

// GET /perfiles devuelve la forma Autor; se acepta tambien _id por si el backend lo manda asi (ver idDe).
type UsuarioLista = Autor & { _id?: string };

@Component({
  selector: 'app-modal-compartir',
  // Escape cierra el modal, salvo que haya un modal de error/exito encima (esa tecla es para el de arriba).
  host: { '(document:keydown.escape)': 'cerrar()' },
  templateUrl: './modal-compartir.html',
  styleUrl: './modal-compartir.css',
})
export class ModalCompartir {
  protected readonly servicio = inject(CompartirService);
  private readonly perfiles = inject(PerfilesApi);
  private readonly api = inject(PublicacionesApi);
  private readonly modal = inject(ModalService);

  protected readonly usuarios = signal<UsuarioLista[]>([]);
  protected readonly cargando = signal(false);
  protected readonly errorCarga = signal(false);
  // enviando: id del usuario al que se esta compartiendo ahora (null si nadie). Evita el doble clic (daria 409).
  protected readonly enviando = signal<string | null>(null);
  protected readonly busqueda = signal('');

  // filtrados: la lista segun el buscador (por nombre de usuario, nombre o apellido).
  protected readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    if (!texto) return this.usuarios();
    return this.usuarios().filter((u) =>
      (u.nombreUsuario + ' ' + u.nombre + ' ' + u.apellido).toLowerCase().includes(texto),
    );
  });

  // solicitud: numero de la ultima carga pedida; una respuesta vieja (modal cerrado y reabierto) se descarta.
  private solicitud = 0;

  constructor() {
    // Cada vez que se abre el modal (la publicacion deja de ser null) se pide la lista de usuarios.
    effect(() => {
      const abierto = this.servicio.publicacion() !== null;
      if (abierto) untracked(() => void this.cargarUsuarios());
    });
  }

  // idDe(): el id del usuario. La forma Autor trae "id"; por las dudas tambien se acepta "_id".
  protected idDe(u: UsuarioLista): string {
    return u.id ?? u._id ?? '';
  }

  protected async cargarUsuarios(): Promise<void> {
    const miSolicitud = ++this.solicitud;
    this.busqueda.set('');
    this.errorCarga.set(false);
    this.cargando.set(true);
    try {
      const lista = await this.perfiles.listarUsuarios();
      if (miSolicitud !== this.solicitud) return;
      this.usuarios.set(lista);
    } catch (err) {
      if (miSolicitud !== this.solicitud) return;
      this.usuarios.set([]);
      // 401: el interceptor cierra la sesion y avisa; aca solo se cierra este modal.
      if (err instanceof HttpErrorResponse && err.status === 401) {
        this.servicio.cerrar();
        return;
      }
      this.errorCarga.set(true);
    } finally {
      if (miSolicitud === this.solicitud) this.cargando.set(false);
    }
  }

  protected cerrar(): void {
    // Si hay otro modal encima (error / exito), Escape es para ese: este no se cierra.
    if (this.modal.modalActivo()) return;
    this.servicio.cerrar();
  }

  // elegir(u): comparte la publicacion con el usuario elegido. El usuario que comparte sale del token en el backend.
  protected async elegir(u: UsuarioLista): Promise<void> {
    const publicacion = this.servicio.publicacion();
    const publicacionId = publicacion?._id;
    const destinatarioId = this.idDe(u);
    if (!publicacion || !publicacionId || !destinatarioId || this.enviando()) return;

    this.enviando.set(destinatarioId);
    try {
      await this.api.compartir(publicacionId, destinatarioId);
      this.servicio.cerrar();
      // Sin await: el aviso de exito no tiene que bloquear nada.
      void this.modal.exito(
        'Publicación compartida',
        'Le compartiste “' + publicacion.titulo + '” a @' + u.nombreUsuario + '.',
      );
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 401) {
        this.servicio.cerrar();
        return;
      }
      if (err instanceof HttpErrorResponse && [400, 403, 404, 409].includes(err.status)) {
        const detalle = err.error?.message;
        const texto = Array.isArray(detalle)
          ? detalle.join('. ')
          : (detalle ?? 'Revisá los datos e intentá de nuevo.');
        await this.modal.error('No pudimos compartir la publicación', texto);
      } else {
        await this.modal.error(
          'No pudimos conectar con el servidor',
          'Intentá de nuevo en unos segundos. Si es el primer ingreso del día, el servidor puede tardar hasta 30 segundos en despertar.',
        );
      }
    } finally {
      this.enviando.set(null);
    }
  }
}
