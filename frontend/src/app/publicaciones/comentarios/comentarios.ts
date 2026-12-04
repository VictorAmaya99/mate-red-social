/*
  es el componente que concentra todo lo de comentarios en el detalle: lista paginada, alta de comentario, edición de los propios y manejo de errores. Recibe el id de la publicación y habla con el backend a través de ComentariosApi.

  Dónde se usa:
  - Lo contiene publicacion-detalle.html.
  - Usa ComentariosApi, ModalService, SesionService y la interfaz Comentario.
  - Su template es comentarios.html.

*/

import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, pattern, required } from '@angular/forms/signals';
import { Comentario } from '../../core/comentario';
import { ModalService } from '../../core/modal-service';
import { SesionService } from '../../core/sesion-service';
import { RouterLink } from '@angular/router'; // necesario para [routerLink] en el enlace al autor
import { FechaRelativa } from '../../shared/pipes/fecha-relativa';
import { ComentariosApi } from '../comentarios-api';

const POR_PAGINA = 10;
const MAX_MENSAJE = 500;

@Component({
  selector: 'app-comentarios',
  imports: [FormField, FormRoot, FechaRelativa, RouterLink], //clickear nombre/foto de otro usuario para ver su perfil, se tiene que agregar RouterLink en imports para usarlo en el html.
  templateUrl: './comentarios.html',
  styleUrl: './comentarios.css',
})
export class Comentarios {
  private readonly api = inject(ComentariosApi);
  private readonly modal = inject(ModalService);
  private readonly sesion = inject(SesionService);

  readonly publicacionId = input.required<string>(); //llega desde <app-comentarios [publicacionId]="id()" />.

  protected readonly items = signal<Comentario[]>([]); //los comentarios cargados. 
  protected readonly total = signal(0); //cuántos hay en el servidor.
  protected readonly cargando = signal(true); //primera carga
  protected readonly cargandoMas = signal(false); //botón "Cargar más"
  protected readonly error = signal<string | null>(null);
  protected readonly enviando = signal(false); //(alta)

  protected readonly maxMensaje = MAX_MENSAJE;
  protected readonly hayMas = computed(() => this.items().length < this.total()); //decide si el botón "Cargar más" sigue visible.

  // ----- Alta de comentario -----
  private readonly datos = signal({ mensaje: '' }); //datos es un signal { mensaje: '' } y f = form(datos, ...) es el Signal Form.
  protected readonly cantidadCaracteres = computed(() => this.datos().mensaje.length);

  protected readonly f = form(
    this.datos,
    (campos) => {
      /*
        Validaciones: required, pattern(/\S/) (que no sean solo espacios) y maxLength(500), con mensajes propios.
      */
      required(campos.mensaje, { message: 'Escribí un comentario' });
      pattern(campos.mensaje, /\S/, { message: 'El comentario no puede tener solo espacios' });
      maxLength(campos.mensaje, MAX_MENSAJE, {
        message: `El comentario puede tener hasta ${MAX_MENSAJE} caracteres`,
      });
    },
    {
      //submission.action es lo que corre al enviar:
      submission: { 
        action: async () => {
          this.enviando.set(true);
          //try/catch/finally: si falla, muestra modal de error; finally apaga enviando.
          try {
            // llama a api.crear
            const nuevo = await this.api.crear(this.publicacionId(), this.datos().mensaje.trim());
            // con la respuesta hace items.update(lista => [nuevo, ...lista]) (el más reciente va primero) y suma 1 al total. Después resetea el form.
            this.items.update((lista) => [nuevo, ...lista]); //Se reemplaza la lista en vez de mutarla ([nuevo, ...lista]). Eso es necesario con OnPush.
            this.total.update((t) => t + 1);
            this.f().reset();
            this.datos.set({ mensaje: '' });
          } catch (err) {
            await this.mostrarErrorEnvio(err);
          } finally {
            this.enviando.set(false);
          }
          return undefined;
        },
      },
    },
  );

  // ----- Edición de comentario propio -----
  protected readonly editandoId = signal<string | null>(null); //id del comentario que se está editando (o null). Solo uno a la vez.
  protected readonly guardando = signal(false); //(edición
  private readonly datosEdicion = signal({ mensaje: '' });
  private mensajeOriginal = '';
  protected readonly cantidadEdicion = computed(() => this.datosEdicion().mensaje.length);

  // fEdit es un segundo Signal Form con las mismas reglas.
  protected readonly fEdit = form(
    this.datosEdicion,
    (campos) => {
      required(campos.mensaje, { message: 'El comentario no puede quedar vacío' });
      pattern(campos.mensaje, /\S/, { message: 'El comentario no puede tener solo espacios' });
      maxLength(campos.mensaje, MAX_MENSAJE, {
        message: `El comentario puede tener hasta ${MAX_MENSAJE} caracteres`,
      });
    },
    {
      submission: {
        action: async () => {
          const id = this.editandoId();
          if (!id) return undefined;
          const mensaje = this.datosEdicion().mensaje.trim();

          // Sin cambios: se cierra sin molestar al servidor ni marcar "(editado)".
          if (mensaje === this.mensajeOriginal) {
            this.editandoId.set(null);
            return undefined;
          }

          this.guardando.set(true);
          try {
            const actualizado = await this.api.editar(this.publicacionId(), id, mensaje);
            this.items.update((lista) => lista.map((c) => (c._id === id ? actualizado : c)));
            this.editandoId.set(null);
          } catch (err) {
            await this.mostrarErrorEdicion(err);
          } finally {
            this.guardando.set(false);
          }
          return undefined;
        },
      },
    },
  );

  // constructor con effect que lee publicacionId() y llama a cargarPrimera: si cambia la publicación, reinicia todo.
  constructor() {   
    effect(() => {
      void this.cargarPrimera(this.publicacionId());
    });
  }

  // esPropio(comentario): compara comentario.usuarioId con sesion.usuario()._id. Es solo UX: muestra u oculta el botón Editar. La verdadera autorización es el 403 del backend.
  protected esPropio(comentario: Comentario): boolean {
    const usuario = this.sesion.usuario();
    return !!usuario && comentario.usuarioId === usuario._id;
  }

  // iniciarEdicion guarda el texto original, resetea el form y carga el mensaje actual.
  protected iniciarEdicion(comentario: Comentario): void {
    this.mensajeOriginal = comentario.mensaje;
    this.fEdit().reset();
    this.datosEdicion.set({ mensaje: comentario.mensaje });
    this.editandoId.set(comentario._id ?? null);
  }

  //cancelarEdicion pone editandoId en null.
  protected cancelarEdicion(): void {
    this.editandoId.set(null);
  }

  private async mostrarErrorEnvio(err: unknown): Promise<void> {
    if (err instanceof HttpErrorResponse && err.status === 400) {
      await this.modal.error('Comentario inválido', 'Revisá el mensaje e intentá de nuevo.');
    } else if (err instanceof HttpErrorResponse && err.status === 404) {
      await this.modal.error(
        'Publicación no disponible',
        'Esta publicación ya no existe, por eso no se puede comentar.',
      );
    } else if (err instanceof HttpErrorResponse && err.status === 401) {
      // El interceptor ya cierra la sesión y avisa.
      return;
    } else {
      await this.modal.error(
        'No pudimos publicar tu comentario',
        'Intentá de nuevo en unos segundos.',
      );
    }
  }

  private async mostrarErrorEdicion(err: unknown): Promise<void> {
    if (err instanceof HttpErrorResponse && err.status === 401) {
      // El interceptor ya cierra la sesión y avisa.
      return;
    } else if (err instanceof HttpErrorResponse && err.status === 403) {
      await this.modal.error('No podés editarlo', 'Solo el autor puede editar este comentario.');
    } else if (err instanceof HttpErrorResponse && err.status === 404) {
      await this.modal.error('Comentario no encontrado', 'Este comentario ya no existe.');
    } else if (err instanceof HttpErrorResponse && err.status === 400) {
      await this.modal.error('Comentario inválido', 'Revisá el mensaje e intentá de nuevo.');
    } else {
      await this.modal.error(
        'No pudimos guardar los cambios',
        'Intentá de nuevo en unos segundos.',
      );
    }
  }

  //  cargarPrimera: limpia la lista y pide listar(id, 10, 0).
  private async cargarPrimera(publicacionId: string): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    this.items.set([]);
    this.editandoId.set(null);
    try {
      const pagina = await this.api.listar(publicacionId, POR_PAGINA, 0);
      this.items.set(pagina.items);
      this.total.set(pagina.total);
    } catch {
      this.error.set('No pudimos cargar los comentarios. Intentá de nuevo en unos segundos.');
    } finally {
      this.cargando.set(false);
    }
  }

  // cargarMas: pide listar(id, 10, items().length)
  protected async cargarMas(): Promise<void> {
    if (this.cargandoMas() || !this.hayMas()) return; //Evita hacer doble click
    this.cargandoMas.set(true);
    this.error.set(null);
    try {
      const pagina = await this.api.listar(
        this.publicacionId(),
        POR_PAGINA,
        this.items().length, //la cantidad de comentarios que ya tenés en la lista.
      );
      // Agrega la página nueva al final con [...lista, ...pagina.items ] y actualiza total
      this.items.update((lista) => [...lista, ...pagina.items]);
      this.total.set(pagina.total);
    } catch {
      this.error.set('No pudimos cargar más comentarios. Intentá de nuevo.');
    } finally {
      this.cargandoMas.set(false);
    }
  }
}
