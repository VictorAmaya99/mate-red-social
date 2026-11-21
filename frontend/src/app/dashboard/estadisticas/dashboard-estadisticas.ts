import { HttpErrorResponse } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { ModalService } from '../../core/modal-service';
import {
  ComentariosPorDia,
  ComentariosPorPublicacion,
  EstadisticasApi,
  PublicacionesPorUsuario,
} from './estadisticas-api';

Chart.register(...registerables);

const PALETA = ['#2f7d5b', '#e0a030', '#3f7fbf', '#c0504d', '#8064a2', '#4bacc6', '#f79646', '#7f7f7f'];

// Fecha local en formato AAAA-MM-DD (el que pide el backend).
function aISO(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function diasAtras(dias: number): Date {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() - dias);
  return fecha;
}

@Component({
  selector: 'app-dashboard-estadisticas',
  templateUrl: './dashboard-estadisticas.html',
  styleUrl: './dashboard-estadisticas.css',
})
export class DashboardEstadisticas {
  private readonly api = inject(EstadisticasApi);
  private readonly modal = inject(ModalService);
  private readonly canvasTorta = viewChild.required<ElementRef<HTMLCanvasElement>>('canvasTorta');
  private readonly canvasLineas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvasLineas');
  private readonly canvasBarras = viewChild.required<ElementRef<HTMLCanvasElement>>('canvasBarras');
  private graficoTorta?: Chart;
  private graficoLineas?: Chart;
  private graficoBarras?: Chart;

  protected readonly desde = signal(aISO(diasAtras(30)));
  protected readonly hasta = signal(aISO(new Date()));
  protected readonly cargando = signal(false);
  protected readonly porUsuario = signal<PublicacionesPorUsuario[]>([]);
  protected readonly porDia = signal<ComentariosPorDia[]>([]);
  protected readonly porPublicacion = signal<ComentariosPorPublicacion[]>([]);

  protected readonly errorRango = computed(() => {
    if (!this.desde() || !this.hasta()) {
      return 'Elegí las dos fechas del lapso.';
    }
    if (this.desde() > this.hasta()) {
      return 'La fecha "Desde" no puede ser posterior a "Hasta".';
    }
    return null;
  });

  constructor() {
    afterNextRender(() => void this.consultar());
    inject(DestroyRef).onDestroy(() => {
      this.graficoTorta?.destroy();
      this.graficoLineas?.destroy();
      this.graficoBarras?.destroy();
    });
  }

  protected cambiarDesde(evento: Event): void {
    this.desde.set((evento.target as HTMLInputElement).value);
  }

  protected cambiarHasta(evento: Event): void {
    this.hasta.set((evento.target as HTMLInputElement).value);
  }

  protected async consultar(): Promise<void> {
    if (this.errorRango() !== null) return;
    this.cargando.set(true);
    try {
      const [usuarios, dias, publicaciones] = await Promise.all([
        this.api.publicacionesPorUsuario(this.desde(), this.hasta()),
        this.api.comentarios(this.desde(), this.hasta()),
        this.api.comentariosPorPublicacion(this.desde(), this.hasta()),
      ]);
      this.porUsuario.set(usuarios);
      this.porDia.set(dias);
      this.porPublicacion.set(publicaciones);
      this.dibujarTorta(usuarios);
      this.dibujarLineas(dias);
      this.dibujarBarras(publicaciones);
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 401) return;
      await this.modal.error(
        'No pudimos cargar las estadísticas',
        'Intentá de nuevo en unos segundos. Si es el primer ingreso del día, el servidor puede tardar hasta 30 segundos en despertar.',
      );
    } finally {
      this.cargando.set(false);
    }
  }

  private dibujarTorta(datos: PublicacionesPorUsuario[]): void {
    this.graficoTorta?.destroy();
    this.graficoTorta = new Chart(this.canvasTorta().nativeElement, {
      type: 'pie',
      data: {
        labels: datos.map((d) => d.nombreUsuario),
        datasets: [
          {
            data: datos.map((d) => d.cantidad),
            backgroundColor: datos.map((_, i) => PALETA[i % PALETA.length]),
          },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });
  }

  private dibujarLineas(datos: ComentariosPorDia[]): void {
    this.graficoLineas?.destroy();
    this.graficoLineas = new Chart(this.canvasLineas().nativeElement, {
      type: 'line',
      data: {
        labels: datos.map((d) => d.fecha),
        datasets: [
          {
            label: 'Comentarios',
            data: datos.map((d) => d.cantidad),
            borderColor: PALETA[0],
            backgroundColor: PALETA[0],
            tension: 0.25,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
      },
    });
  }

  private dibujarBarras(datos: ComentariosPorPublicacion[]): void {
    this.graficoBarras?.destroy();
    this.graficoBarras = new Chart(this.canvasBarras().nativeElement, {
      type: 'bar',
      data: {
        labels: datos.map((d) => d.titulo),
        datasets: [
          {
            label: 'Comentarios',
            data: datos.map((d) => d.cantidad),
            backgroundColor: PALETA[2],
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
      },
    });
  }
}
