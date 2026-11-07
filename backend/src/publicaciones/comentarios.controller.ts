import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { RequestAutenticado } from '../autenticacion/request-autenticado';
import { ComentariosService } from './comentarios.service';
import { ComentarioDto } from './dto/comentario.dto';

@Controller('publicaciones/:publicacionId/comentarios')
@UseGuards(AuthGuard('jwt'))
export class ComentariosController {
  constructor(private readonly comentarios: ComentariosService) {}

  @Post()
  crear(
    @Param('publicacionId') publicacionId: string,
    @Body() dto: ComentarioDto,
    @Req() req: RequestAutenticado,
  ) {
    return this.comentarios.crear(publicacionId, req.user.id, dto.mensaje);
  }

  @Put(':comentarioId')
  editar(
    @Param('publicacionId') publicacionId: string,
    @Param('comentarioId') comentarioId: string,
    @Body() dto: ComentarioDto,
    @Req() req: RequestAutenticado,
  ) {
    return this.comentarios.editar(
      publicacionId,
      comentarioId,
      req.user.id,
      dto.mensaje,
    );
  }

  @Get()
  listar(
    @Param('publicacionId') publicacionId: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const limite = limit === undefined ? 10 : Number(limit);
    const desplazamiento = offset === undefined ? 0 : Number(offset);

    if (!Number.isInteger(limite) || limite < 1) {
      throw new BadRequestException('limit debe ser un entero mayor que cero');
    }
    if (!Number.isInteger(desplazamiento) || desplazamiento < 0) {
      throw new BadRequestException('offset debe ser un entero no negativo');
    }

    return this.comentarios.listar(publicacionId, limite, desplazamiento);
  }
}
