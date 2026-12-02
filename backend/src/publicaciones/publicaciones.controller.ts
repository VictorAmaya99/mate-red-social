import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { RequestAutenticado } from '../autenticacion/request-autenticado';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto';
import { ListarPublicacionesDto } from './dto/listar-publicaciones.dto';
import { PublicacionesService } from './publicaciones.service';

@Controller('publicaciones')
@UseGuards(AuthGuard('jwt'))
export class PublicacionesController {
  constructor(private readonly publicacionesService: PublicacionesService) {}

  @Post()
  crear(@Body() dto: CrearPublicacionDto, @Req() req: RequestAutenticado) {
    return this.publicacionesService.crear({
      titulo: dto.titulo,
      mensaje: dto.mensaje,
      imagen: dto.imagen ?? null,
      usuarioId: req.user.id,
    });
  }

  @Get()
  // Sprint 6: se agrega @Req para saber quien pide "mis guardadas" (el id sale del token, no de un parametro).
  listar(
    @Query() query: ListarPublicacionesDto,
    @Req() req: RequestAutenticado,
  ) {
    return this.publicacionesService.listar({
      usuarioId: query.usuarioId,
      limit: query.limit ?? 10,
      offset: query.offset ?? 0,
      orden: query.orden ?? 'fecha',
      // guardadas=true: se filtra por el usuario logueado. Nadie puede pedir los guardados de otro.
      guardadasPor: query.guardadas ? req.user.id : undefined,
    });
  }

  @Get(':id')
  buscarPorId(@Param('id') id: string) {
    return this.publicacionesService.obtenerConAutor(id); // obtenerConAutor: busca la publicación y le agrega el autor. Así la pantalla de detalle muestra el nombre y la foto del autor.
  }

  @Delete(':id')
  eliminar(@Param('id') id: string, @Req() req: RequestAutenticado) {
    return this.publicacionesService.eliminar(id, req.user.id);
  }

  @Post(':id/like')
  agregarLike(@Param('id') id: string, @Req() req: RequestAutenticado) {
    return this.publicacionesService.agregarLike(id, req.user.id);
  }

  @Delete(':id/like')
  quitarLike(@Param('id') id: string, @Req() req: RequestAutenticado) {
    return this.publicacionesService.quitarLike(id, req.user.id);
  }

  // Sprint 6 - POST /publicaciones/:id/guardar: guarda la publicación para el usuario del token. 201 al crear.
  @Post(':id/guardar')
  guardar(@Param('id') id: string, @Req() req: RequestAutenticado) {
    return this.publicacionesService.guardar(id, req.user.id);
  }

  // Sprint 6 - POST /publicaciones/:id/quitar-guardado: la saca de sus guardados (el enunciado pide POST).
  // @HttpCode(200): no crea nada, por eso no devuelve el 201 que Nest da por defecto a los POST.
  @Post(':id/quitar-guardado')
  @HttpCode(HttpStatus.OK)
  quitarGuardado(@Param('id') id: string, @Req() req: RequestAutenticado) {
    return this.publicacionesService.quitarGuardado(id, req.user.id);
  }
}
