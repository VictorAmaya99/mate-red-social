import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service';

@Controller('publicaciones')
export class PublicacionesController {
  constructor(private readonly publicacionesService: PublicacionesService) {}

  @Post()
  crear(@Body() body: any) {
    return this.publicacionesService.crear({
      titulo: body.titulo,
      mensaje: body.mensaje,
      imagen: body.imagen ?? null,
      usuarioId: body.usuarioId,
    });
  }

  @Get()
  listar(
    @Query('usuarioId') usuarioId?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
    @Query('orden') orden?: 'fecha' | 'likes',
  ) {
    const limite = limit === undefined ? 10 : Number(limit);
    const desplazamiento = offset === undefined ? 0 : Number(offset);

    if (!Number.isInteger(limite) || limite < 1) {
      throw new BadRequestException('limit debe ser un entero mayor que cero');
    }
    if (!Number.isInteger(desplazamiento) || desplazamiento < 0) {
      throw new BadRequestException('offset debe ser un entero no negativo');
    }

    return this.publicacionesService.listar({
      usuarioId,
      limit: limite,
      offset: desplazamiento,
      orden: orden ?? 'fecha',
    });
  }

  @Get(':id')
  buscarPorId(@Param('id') id: string) {
    return this.publicacionesService.buscarPorId(id);
  }

  @Delete(':id')
  eliminar(@Param('id') id: string, @Body() body: any) {
    return this.publicacionesService.eliminar(id, body.usuarioId);
  }

  @Post(':id/like')
  agregarLike(@Param('id') id: string, @Body() body: any) {
    return this.publicacionesService.agregarLike(id, body.userId);
  }

  @Delete(':id/like')
  quitarLike(@Param('id') id: string, @Body() body: any) {
    return this.publicacionesService.quitarLike(id, body.userId);
  }
}
