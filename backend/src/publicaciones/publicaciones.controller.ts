import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto';
import { EliminarPublicacionDto } from './dto/eliminar-publicacion.dto';
import { LikeDto } from './dto/like.dto';
import { ListarPublicacionesDto } from './dto/listar-publicaciones.dto';
import { PublicacionesService } from './publicaciones.service';

@Controller('publicaciones')
export class PublicacionesController {
  constructor(private readonly publicacionesService: PublicacionesService) {}

  @Post()
  crear(@Body() dto: CrearPublicacionDto) {
    return this.publicacionesService.crear({
      titulo: dto.titulo,
      mensaje: dto.mensaje,
      imagen: dto.imagen ?? null,
      usuarioId: dto.usuarioId,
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
    return this.publicacionesService.buscarPorId(id);
  }

  @Delete(':id')
  eliminar(@Param('id') id: string, @Body() dto: EliminarPublicacionDto) {
    return this.publicacionesService.eliminar(id, dto.usuarioId);
  }

  @Post(':id/like')
  agregarLike(@Param('id') id: string, @Body() dto: LikeDto) {
    return this.publicacionesService.agregarLike(id, dto.userId);
  }

  @Delete(':id/like')
  quitarLike(@Param('id') id: string, @Body() dto: LikeDto) {
    return this.publicacionesService.quitarLike(id, dto.userId);
  }
}
