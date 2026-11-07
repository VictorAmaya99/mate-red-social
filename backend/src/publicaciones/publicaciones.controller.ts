import {
  BadRequestException,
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
