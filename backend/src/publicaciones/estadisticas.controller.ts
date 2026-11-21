import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../autenticacion/roles.decorator';
import { RolesGuard } from '../autenticacion/roles.guard';
import { EstadisticasService } from './estadisticas.service';
import { armarRango } from './rango-fechas';

@Controller('estadisticas')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('administrador')
export class EstadisticasController {
  constructor(private readonly estadisticas: EstadisticasService) {}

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
