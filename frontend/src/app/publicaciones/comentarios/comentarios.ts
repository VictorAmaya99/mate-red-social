import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Comentario } from '../../core/comentario';
import { ComentariosApi } from '../comentarios-api';

const POR_PAGINA = 10;

@Component({
  selector: 'app-comentarios',
  templateUrl: './comentarios.html',
  styleUrl: './comentarios.css',
})
export class Comentarios {
  private readonly api = inject(ComentariosApi);

  readonly publicacionId = input.required<string>();

  protected readonly items = signal<Comentario[]>([]);
  protected readonly total = signal(0);
  protected readonly cargando = signal(true);
  protected readonly cargandoMas = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly hayMas = computed(() => this.items().length < this.total());

  constructor() {
    // Si cambia la publicación, se reinicia la lista.
    effect(() => {
      void this.cargarPrimera(this.publicacionId());
    });
  }

  private async cargarPrimera(publicacionId: string): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    this.items.set([]);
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

  protected async cargarMas(): Promise<void> {
    if (this.cargandoMas() || !this.hayMas()) return;
    this.cargandoMas.set(true);
    this.error.set(null);
    try {
      const pagina = await this.api.listar(
        this.publicacionId(),
        POR_PAGINA,
        this.items().length,
      );
      this.items.update((lista) => [...lista, ...pagina.items]);
      this.total.set(pagina.total);
    } catch {
      this.error.set('No pudimos cargar más comentarios. Intentá de nuevo.');
    } finally {
      this.cargandoMas.set(false);
    }
  }

  protected formatDate(value?: string): string {
    return value
      ? new Date(value).toLocaleString('es-AR', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Ahora';
  }
}
