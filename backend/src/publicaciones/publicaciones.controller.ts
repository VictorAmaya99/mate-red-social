import {
  Body,
  Controller,
  Delete,
  Get,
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
  listar(@Query() query: ListarPublicacionesDto) {
    return this.publicacionesService.listar({
      usuarioId: query.usuarioId,
      limit: query.limit ?? 10,
      offset: query.offset ?? 0,
      orden: query.orden ?? 'fecha',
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
}
