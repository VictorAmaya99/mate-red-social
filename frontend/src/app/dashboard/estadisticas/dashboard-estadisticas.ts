/*
  Es la pantalla Dashboard / Estadisticas (solo administrador). Muestra graficos de Chart.js
  sobre un lapso de tiempo elegible (Desde / Hasta):
   - Sprint 4: publicaciones por usuario (torta), comentarios por dia (lineas) y
     comentarios por publicacion (barras).
   - Sprint 5: ingresos (log in) por usuario (barras), visitas a mi perfil por dia (lineas)
     y me gusta otorgados por dia (lineas).
  Todos los pedidos salen juntos en consultar() y comparten el mismo lapso.

  Donde se usa:
  - app.routes.ts la carga en la ruta dashboard/estadisticas (protegida por adminGuard).
  - Usa EstadisticasApi (estadisticas-api.ts) para pedir los datos y ModalService para los errores.
  - Su template es dashboard-estadisticas.html (un <canvas> por grafico).
*/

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
  CantidadPorDia,
  ComentariosPorDia,
  ComentariosPorPublicacion,
  EstadisticasApi,
  IngresosPorUsuario,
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
  // Chart.js es una librería que dibuja gráficos sobre un <canvas>. El componente lo toma con viewChild.
  private readonly canvasTorta = viewChild.required<ElementRef<HTMLCanvasElement>>('canvasTorta');
  private readonly canvasLineas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvasLineas');
  private readonly canvasBarras = viewChild.required<ElementRef<HTMLCanvasElement>>('canvasBarras');
  private graficoTorta?: Chart;
  private graficoLineas?: Chart;
  private graficoBarras?: Chart;
  // Sprint 5: canvas de los tres graficos nuevos (uno por cada <canvas #...> del HTML).
  private readonly canvasIngresos = viewChild.required<ElementRef<HTMLCanvasElement>>('canvasIngresos');
  private readonly canvasVisitas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvasVisitas');
  private readonly canvasLikes = viewChild.required<ElementRef<HTMLCanvasElement>>('canvasLikes');
  // Referencias a los graficos nuevos: se guardan para poder destruirlos antes de redibujar.
  private graficoIngresos?: Chart;
  private graficoVisitas?: Chart;
  private graficoLikes?: Chart;

  // dos inputs type="date": Desde y Hasta, guardados en los signals desde y hasta.
  protected readonly desde = signal(aISO(diasAtras(30))); //desde es hace 30 días (por defecto)
  protected readonly hasta = signal(aISO(new Date())); // fecha de hoy (por defecto)
  protected readonly cargando = signal(false);
  protected readonly porUsuario = signal<PublicacionesPorUsuario[]>([]);
  protected readonly porDia = signal<ComentariosPorDia[]>([]);
  protected readonly porPublicacion = signal<ComentariosPorPublicacion[]>([]);
  // Sprint 5: datos de los graficos nuevos. El HTML los usa para mostrar el mensaje de "sin datos".
  protected readonly ingresos = signal<IngresosPorUsuario[]>([]);
  protected readonly visitas = signal<CantidadPorDia[]>([]);
  protected readonly likes = signal<CantidadPorDia[]>([]);

  /*
    La validación es un computed llamado errorRango, con dos reglas:
    - Si falta alguna de las dos fechas: "Elegí las dos fechas del lapso". 
    - Si desde es posterior a hasta: "La fecha Desde no puede ser posterior a Hasta".
  */
  protected readonly errorRango = computed(() => {
    if (!this.desde() || !this.hasta()) {
      return 'Elegí las dos fechas del lapso.';
    }
    if (this.desde() > this.hasta()) {
      return 'La fecha "Desde" no puede ser posterior a "Hasta".';
    }
    return null;
  });

  // Antes de dibujar de nuevo, se hace destroy() del gráfico anterior. Si no, se apilarían unos sobre otros al consultar otra vez. Al cerrar la pantalla (onDestroy), también se destruyen los tres gráficos.
  constructor() {
    afterNextRender(() => void this.consultar());
    inject(DestroyRef).onDestroy(() => {
      this.graficoTorta?.destroy();
      this.graficoLineas?.destroy();
      this.graficoBarras?.destroy();
      // Sprint 5: tambien se destruyen los tres graficos nuevos.
      this.graficoIngresos?.destroy();
      this.graficoVisitas?.destroy();
      this.graficoLikes?.destroy();
    });
  }

  protected cambiarDesde(evento: Event): void {
    this.desde.set((evento.target as HTMLInputElement).value);
  }

  protected cambiarHasta(evento: Event): void {
    this.hasta.set((evento.target as HTMLInputElement).value);
  }

  // consultar() hace tres pedidos en paralelo con Promise.all, uno por cada endpoint: publicaciones-por-usuario, comentarios (por día), comentarios-por-publicacion.
  protected async consultar(): Promise<void> {
    if (this.errorRango() !== null) return;
    this.cargando.set(true);
    try {
      // Los 6 pedidos salen en paralelo con el mismo lapso (los 3 ultimos son del Sprint 5).
      const [usuarios, dias, publicaciones, ingresos, visitas, likes] = await Promise.all([
        this.api.publicacionesPorUsuario(this.desde(), this.hasta()),
        this.api.comentarios(this.desde(), this.hasta()),
        this.api.comentariosPorPublicacion(this.desde(), this.hasta()),
        this.api.ingresosPorUsuario(this.desde(), this.hasta()),
        this.api.visitasAMiPerfil(this.desde(), this.hasta()),
        this.api.likesPorDia(this.desde(), this.hasta()),
      ]);
      this.porUsuario.set(usuarios);
      this.porDia.set(dias);
      this.porPublicacion.set(publicaciones);
      this.ingresos.set(ingresos);
      this.visitas.set(visitas);
      this.likes.set(likes);
      this.dibujarTorta(usuarios);
      this.dibujarLineas(dias);
      this.dibujarBarras(publicaciones);
      this.dibujarIngresos(ingresos);
      // Visitas y me gusta son la misma forma de grafico (fecha + cantidad): comparten el metodo de dibujo.
      this.graficoVisitas = this.dibujarLineaPorDia(
        this.canvasVisitas().nativeElement, this.graficoVisitas, visitas, 'Visitas a mi perfil', PALETA[1],
      );
      this.graficoLikes = this.dibujarLineaPorDia(
        this.canvasLikes().nativeElement, this.graficoLikes, likes, 'Me gusta', PALETA[3],
      );
    } catch (err) {
      // Si hay error, se muestra el mensaje y el botón Consultar queda deshabilitado.
      if (err instanceof HttpErrorResponse && err.status === 401) return;
      await this.modal.error(
        'No pudimos cargar las estadísticas',
        'Intentá de nuevo en unos segundos. Si es el primer ingreso del día, el servidor puede tardar hasta 30 segundos en despertar.',
      );
    } finally {
      this.cargando.set(false);
    }
  }

  // Torta (type: 'pie'): publicaciones por usuario. Las etiquetas son los nombres de usuario y los valores, las cantidades.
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

  // Líneas (type: 'line'): comentarios por día. Eje X con las fechas.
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

  // Barras (type: 'bar', horizontales con indexAxis: 'y'): comentarios por publicación, con el título de cada una.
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

  // Sprint 5 - Barras verticales (type: 'bar'): cantidad de ingresos (log in) por usuario.
  // Etiquetas = nombres de usuario; valores = cantidad de ingresos en el lapso.
  private dibujarIngresos(datos: IngresosPorUsuario[]): void {
    this.graficoIngresos?.destroy(); // evita que se apile sobre el grafico anterior
    this.graficoIngresos = new Chart(this.canvasIngresos().nativeElement, {
      type: 'bar',
      data: {
        labels: datos.map((d) => d.nombreUsuario),
        datasets: [
          {
            label: 'Ingresos',
            data: datos.map((d) => d.cantidad),
            backgroundColor: PALETA[4],
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        // precision: 0 -> el eje Y muestra solo numeros enteros (no tiene sentido 1,5 ingresos).
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
      },
    });
  }

  // Sprint 5 - Lineas (type: 'line') de cantidad por dia. Lo usan "visitas a mi perfil" y "me gusta por dia",
  // que tienen la misma forma de datos (fecha + cantidad). Destruye el grafico anterior (si hay),
  // dibuja el nuevo y lo devuelve para que quien llama lo guarde y pueda destruirlo la proxima vez.
  private dibujarLineaPorDia(
    canvas: HTMLCanvasElement,
    anterior: Chart | undefined,
    datos: CantidadPorDia[],
    etiqueta: string,
    color: string,
  ): Chart {
    anterior?.destroy();
    return new Chart(canvas, {
      type: 'line',
      data: {
        labels: datos.map((d) => d.fecha),
        datasets: [
          {
            label: etiqueta,
            data: datos.map((d) => d.cantidad),
            borderColor: color,
            backgroundColor: color,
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
}
