import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../autenticacion/roles.decorator';
import { RolesGuard } from '../autenticacion/roles.guard';
import { EstadisticasService } from './estadisticas.service';
import { armarRango } from './rango-fechas';

// El controller usa los mismos guards admin, así que solo entra un administrador.
@Controller('estadisticas')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('administrador')
export class EstadisticasController {
  constructor(private readonly estadisticas: EstadisticasService) {}

  /*
    Tiene tres rutas GET: publicaciones-por-usuario, comentarios y comentarios-por-publicacion.

    Las tres reciben desde y hasta por query (por ejemplo ?desde=2026-11-01&hasta=2026-11-24).

    Cada una llama primero a armarRango(desde, hasta) y le pasa el resultado al service.
  */
  @Get('publicaciones-por-usuario')
  publicacionesPorUsuario(
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    return this.estadisticas.publicacionesPorUsuario(armarRango(desde, hasta));
  }

  @Get('comentarios')
  comentarios(@Query('desde') desde?: string, @Query('hasta') hasta?: string) {
    return this.estadisticas.comentariosPorDia(armarRango(desde, hasta));
  }

  @Get('comentarios-por-publicacion')
  comentariosPorPublicacion(
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    return this.estadisticas.comentariosPorPublicacion(
      armarRango(desde, hasta),
    );
  }
}
