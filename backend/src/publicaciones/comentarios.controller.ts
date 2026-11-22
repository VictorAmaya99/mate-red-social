/*
Este archivo está registrado en publicaciones.module.ts (en controllers) y llama a comentarios.serice.ts.
El front lo consume desde comentarios-api.ts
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



@Controller('publicaciones/:publicacionId/comentarios') //Prefijo de ruta, con el id de la publicación como parámetro dinámico.
// Protege las tres rutas. Sin token válido responde 401 automático sin llegar al método.
@UseGuards(AuthGuard('jwt')) 
export class ComentariosController {
  constructor(private readonly comentarios: ComentariosService) {}
  
  /*
  @Post(), @Put(':comentarioId'), @Get(): decoradores de ruta para crear, editar y listar.
  */

  @Post()
  crear(
    // @Param, @Body, @Query: sacan el id de la URL, el mensaje (validado por ComentariosDto con ValidationPipe) y usan tambien limit/offset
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
    // @Req() req: decorador que te da el objeto de la petición HTTP completa:
    @Req() req: RequestAutenticado, // RequestAutenticado: Tipo (en dto/request-autenticado.ts) que le dice a TypeScript que req.user existe y tiene id, correo, nombreUsuario y perfil.
  ) {
    return this.comentarios.editar(
      publicacionId,
      comentarioId,
      req.user.id, //req-user: "el id del usuario autenticado", lo único que se necesita para crear y editar para saber quién es el autor.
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
