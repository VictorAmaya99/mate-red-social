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
import { CompartidosService } from './compartidos.service'; // Sprint 6: logica de compartir
import { CompartirPublicacionDto } from './dto/compartir-publicacion.dto';
import { ListarCompartidasDto } from './dto/listar-compartidas.dto';
import { PublicacionesService } from './publicaciones.service';

@Controller('publicaciones')
@UseGuards(AuthGuard('jwt'))
export class PublicacionesController {
  constructor(
    private readonly publicacionesService: PublicacionesService,
    // Sprint 6: logica de compartir y de listar las publicaciones compartidas conmigo.
    private readonly compartidosService: CompartidosService,
  ) {}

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

  // Sprint 6 - GET /publicaciones/compartidas: las publicaciones que otros le compartieron al usuario del token,
  // con quien las compartio. DEBE ir antes de @Get(':id') (ver comentario arriba). Paginado con limit y offset.
  @Get('compartidas')
  compartidas(
    @Query() query: ListarCompartidasDto,
    @Req() req: RequestAutenticado,
  ) {
    return this.compartidosService.listarCompartidas(
      req.user.id,
      query.limit ?? 10,
      query.offset ?? 0,
    );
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

  // Sprint 6 - POST /publicaciones/:id/compartir: el usuario del token le comparte la publicacion a otro usuario
  // (destinatarioId viene en el body). 201 al crear; 400, 404 y 409 los resuelve CompartidosService.
  @Post(':id/compartir')
  compartir(
    @Param('id') id: string,
    @Body() dto: CompartirPublicacionDto,
    @Req() req: RequestAutenticado,
  ) {
    return this.compartidosService.compartir(id, req.user.id, dto.destinatarioId);
  }
}
