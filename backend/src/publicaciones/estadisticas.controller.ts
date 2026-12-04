import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common'; // Req: para leer el usuario del token
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../autenticacion/roles.decorator';
import type { RequestAutenticado } from '../autenticacion/request-autenticado'; // tipa req.user (id, correo, nombreUsuario, perfil)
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
    Tiene seis rutas GET: publicaciones-por-usuario, comentarios y comentarios-por-publicacion (Sprint 4), más
    ingresos-por-usuario, visitas-a-mi-perfil y likes-por-dia (Sprint 5).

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

  // GET /estadisticas/ingresos-por-usuario?desde=...&hasta=...
  // Cantidad de ingresos (logins) de cada usuario dentro del lapso. Entrega los datos al frontend
  @Get('ingresos-por-usuario')
  ingresosPorUsuario(
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    return this.estadisticas.ingresosPorUsuario(armarRango(desde, hasta));
  }

  /* 
    GET /estadisticas/visitas-a-mi-perfil?desde=...&hasta=...
    - Visitas por día al perfil del administrador logueado, sin contar las propias.
    - El id sale del token (req.user.id) y no de un parámetro: así nadie puede consultar las visitas de otro.
  */
  @Get('visitas-a-mi-perfil')
  visitasAMiPerfil(
    @Req() req: RequestAutenticado,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    return this.estadisticas.visitasAMiPerfil(armarRango(desde, hasta), req.user.id);
  }

  // GET /estadisticas/likes-por-dia?desde=...&hasta=..., Cantidad de me gusta otorgados por día dentro del lapso.
  // Entrega la serie al frontend.
  @Get('likes-por-dia')
  likesPorDia(@Query('desde') desde?: string, @Query('hasta') hasta?: string) {
    return this.estadisticas.likesPorDia(armarRango(desde, hasta));
  }
}
