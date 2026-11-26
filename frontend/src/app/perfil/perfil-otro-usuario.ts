/*
  Pantalla de perfil de OTRO usuario (Sprint 5), en la ruta /usuarios/:id.
  Muestra sus datos públicos y sus últimas 3 publicaciones con los últimos comentarios de cada una.
  Se llega haciendo clic en el nombre o la foto de un autor.

  Qué hace al abrirse:
  - Lee el :id de la URL.
  - Si el id es el del usuario logueado, redirige a /perfil (Mi Perfil). Así no se cuenta una visita a uno mismo.
  - Si no, pide el perfil a PerfilesApi. Al pedirlo, el backend guarda una visita a ese perfil.
  - Después pide las últimas 3 publicaciones del usuario y los comentarios de cada una (igual que Mi Perfil).
  - Si el logueado es administrador, cada publicación tiene un botón "Dar de baja" (baja lógica).

  Dónde se usa:
  - Lo carga app.routes.ts con lazy loading en la ruta usuarios/:id.
  - Usa perfiles-api.ts, publicaciones-api.ts y comentarios-api.ts para hablar con el backend.
  - Comparte el CSS de mi-perfil.css para verse igual que Mi Perfil.
*/

import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'; // corta la suscripción sola al destruir el componente
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Comentario } from '../core/comentario';
import { ModalService } from '../core/modal-service';
import { PerfilPublico } from '../core/perfil-publico';
import { Publicacion } from '../core/publicacion';
import { SesionService } from '../core/sesion-service';
import { ComentariosApi } from '../publicaciones/comentarios-api';
import { PublicacionesApi } from '../publicaciones/publicaciones-api';
import { ImagenRota } from '../shared/directivas/imagen-rota';
import { FechaRelativa } from '../shared/pipes/fecha-relativa';
import { Recortar } from '../shared/pipes/recortar';
import { PerfilesApi } from './perfiles-api';

@Component({
  selector: 'app-perfil-otro-usuario',
  imports: [RouterLink, FechaRelativa, Recortar, ImagenRota],
  templateUrl: 'perfil-otro-usuario.html',
  // mi-perfil.css se reutiliza para que las dos pantallas se vean iguales; el segundo archivo tiene solo lo extra.
  styleUrls: ['mi-perfil.css', 'perfil-otro-usuario.css'],
})
export class PerfilOtroUsuario {
  private readonly route = inject(ActivatedRoute); // para leer el :id de la URL
  private readonly router = inject(Router); // para redirigir a /perfil si es el propio
  private readonly sesion = inject(SesionService); // quién es el usuario logueado
  private readonly modal = inject(ModalService); // confirmaciones y errores (nunca alert)
  private readonly perfilesApi = inject(PerfilesApi); // GET /perfiles/:id
  private readonly publicacionesApi = inject(PublicacionesApi); // listar y dar de baja publicaciones
  private readonly comentariosApi = inject(ComentariosApi); // últimos comentarios de cada publicación

  // Solo el administrador ve el botón "Dar de baja".
  protected readonly esAdmin = this.sesion.esAdmin;

  protected readonly perfil = signal<PerfilPublico | null>(null); // datos del usuario que se mira
  protected readonly publicaciones = signal<Publicacion[]>([]); // sus últimas 3 publicaciones
  // Últimos comentarios de cada publicación, indexados por id de publicación.
  protected readonly comentarios = signal<Record<string, Comentario[]>>({});
  protected readonly cargando = signal(false);
  protected readonly noEncontrado = signal(false); // true si el backend respondió 404

  // Se incrementa en cada carga. Sirve para descartar respuestas viejas si el id cambia mientras se espera.
  private solicitudActual = 0;

  constructor() {
    /*
      paramMap emite cada vez que cambia el :id, aunque Angular reutilice este mismo componente
      (por ejemplo de /usuarios/A a /usuarios/B). Con un simple "snapshot" no se enteraría del cambio.
    */
    this.route.paramMap
      .pipe(takeUntilDestroyed())
      .subscribe((params) => void this.cargar(params.get('id')));
  }

  // Iniciales para el círculo cuando el usuario no tiene foto.
  protected readonly iniciales = computed(() => {
    const p = this.perfil();
    return p ? `${p.nombre.charAt(0)}${p.apellido.charAt(0)}` : '';
  });

  // Fecha de nacimiento legible. timeZone UTC para que no se corra un día por la zona horaria.
  protected readonly fechaNacimiento = computed(() => {
    const p = this.perfil();
    if (!p) return '';
    return new Date(p.fechaNacimiento).toLocaleDateString('es-AR', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  });

  /*
    cargar(id): arma toda la pantalla para el usuario con ese id.
    Primero limpia lo anterior, después decide: sin id => no encontrado; id propio => redirige a Mi Perfil;
    si no, pide el perfil y las publicaciones.
  */
  private async cargar(id: string | null): Promise<void> {
    const solicitud = ++this.solicitudActual;
    this.perfil.set(null);
    this.publicaciones.set([]);
    this.comentarios.set({});
    this.noEncontrado.set(false);

    if (!id) {
      this.noEncontrado.set(true);
      return;
    }
    // Mirar tu propio perfil no es una "visita": se manda a Mi Perfil sin llamar al backend.
    if (id === this.sesion.usuarioId()) {
      await this.router.navigate(['/perfil'], { replaceUrl: true });
      return;
    }

    this.cargando.set(true);
    try {
      const perfil = await this.perfilesApi.obtener(id); // acá el backend registra la visita
      if (solicitud !== this.solicitudActual) return; // el id cambió mientras esperábamos: se descarta
      this.perfil.set(perfil);
      await this.cargarPublicaciones(id, solicitud);
    } catch (err) {
      if (solicitud !== this.solicitudActual) return;
      await this.manejarError(err);
    } finally {
      if (solicitud === this.solicitudActual) this.cargando.set(false);
    }
  }

  /*
    cargarPublicaciones: trae las últimas 3 publicaciones del usuario (listar con limit 3, offset 0, orden por
    fecha) y, para cada una, sus últimos 3 comentarios. Si falla el pedido de comentarios de una publicación,
    esa queda sin comentarios y las demás siguen normales.
  */
  private async cargarPublicaciones(id: string, solicitud: number): Promise<void> {
    const respuesta = await this.publicacionesApi.listar(id, 3, 0);
    if (solicitud !== this.solicitudActual) return;
    this.publicaciones.set(respuesta.items);

    const entradas = await Promise.all(
      respuesta.items
        .filter((p) => !!p._id)
        .map(async (p) => {
          try {
            const pagina = await this.comentariosApi.listar(p._id as string, 3, 0);
            return [p._id as string, pagina.items] as const;
          } catch {
            return [p._id as string, [] as Comentario[]] as const;
          }
        }),
    );
    if (solicitud !== this.solicitudActual) return;
    this.comentarios.set(Object.fromEntries(entradas));
  }

  /*
    darDeBaja: acción de administrador sobre una publicación del usuario que se está mirando.
    Pide confirmación con un modal, llama al DELETE (baja lógica: la publicación y sus comentarios dejan de
    estar disponibles) y vuelve a pedir las últimas 3 para que entre la siguiente.
    Solo se recargan las publicaciones, NO el perfil: recargar el perfil sumaría una visita falsa.
  */
  protected async darDeBaja(publicacion: Publicacion): Promise<void> {
    const id = publicacion._id;
    const perfil = this.perfil();
    if (!id || !perfil) return;

    const confirmado = await this.modal.confirmar(
      'Dar de baja publicación',
      `Vas a dar de baja “${publicacion.titulo}”. La publicación y sus comentarios dejarán de estar disponibles.`,
      'Dar de baja',
    );
    if (!confirmado) return;

    try {
      await this.publicacionesApi.eliminar(id);
    } catch (err) {
      // El 401 lo maneja el interceptor (cierra sesión y avisa).
      if (err instanceof HttpErrorResponse && err.status === 401) return;
      await this.modal.error('No se pudo completar la acción', this.mensajeDeError(err));
      return;
    }

    try {
      await this.cargarPublicaciones(perfil._id, this.solicitudActual);
    } catch (err) {
      await this.manejarError(err);
    }
  }

  // Texto claro para el modal según el tipo de error de la baja.
  private mensajeDeError(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) return 'No se pudo conectar con el servidor. Intentá de nuevo.';
      if (typeof err.error?.message === 'string') return err.error.message;
    }
    return 'Ocurrió un error inesperado. Intentá de nuevo.';
  }

  // Errores al cargar: 401 lo resuelve el interceptor; 404 muestra "no encontrado"; el resto, un modal.
  private async manejarError(err: unknown): Promise<void> {
    if (err instanceof HttpErrorResponse && err.status === 401) return;
    if (err instanceof HttpErrorResponse && err.status === 404) {
      this.noEncontrado.set(true);
      return;
    }
    await this.modal.error(
      'No pudimos cargar el perfil',
      'Intentá de nuevo en unos segundos. Si es el primer ingreso del día, el servidor puede tardar hasta 30 segundos en despertar.',
    );
  }
}
