/*
 Este achivo:
 - Se registra en publicaciones.module.ts (en controllers).
 - Llama a comentarios.service.ts y usa comentario.dto.ts y el tipo RequestAutenticado.
 - El frontend lo consume desde comentarios-api.ts.
*/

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

//(S3)Ruta base con el id de la publicación como parámetro dinámico
@Controller('publicaciones/:publicacionId/comentarios')
@UseGuards(AuthGuard('jwt')) //El guard corre antes de cualquier método. Pasa el token a JwtStrategy, que verifica firma y vencimiento. Si falla, responde 401 sin entrar al método.
export class ComentariosController {
  constructor(private readonly comentarios: ComentariosService) {}

  /*
  crear: agrega un comentario. El autor sale de req.user.id.

  @Param, @Body, @Query: sacan datos de la URL, del cuerpo (validado por ComentarioDto) y de la query string.
  */
  @Post()
  crear(
    @Param('publicacionId') publicacionId: string,
    @Body() dto: ComentarioDto,
    // @Req() req: decorador que te da el objeto de la petición HTTP completa:
    @Req() req: RequestAutenticado, // RequestAutenticado: Tipo (en dto/request-autenticado.ts) que le dice a TypeScript que req.user existe y tiene id, correo, nombreUsuario y perfil.
  ) {
    return this.comentarios.crear(publicacionId, req.user.id, dto.mensaje);
  }

  /*
  editar: modifica el mensaje. Recibe tembien req.user.id para que el service verifique que sea el autor.
  */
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
      req.user.id, //req-user: "el id del usuario autenticado", lo único que se necesita para crear y editar para saber quién es el autor.
      dto.mensaje,
    );
  }

  /*
  listar: lee limit (default 10) y offset (default 0), los valida y lanza 400 si no son enteros válidos.
  */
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
