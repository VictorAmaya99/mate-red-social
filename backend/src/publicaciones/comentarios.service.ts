import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comentario, ComentarioDocument } from './comentario.schema';
import { PublicacionesService } from './publicaciones.service';
import { UsuariosService } from '../usuarios/usuarios.service';
import { conAutor, conAutorUno } from './con-autor';

@Injectable()
export class ComentariosService {
  constructor(
    @InjectModel(Comentario.name)
    private readonly comentarioModel: Model<ComentarioDocument>,
    private readonly publicacionesService: PublicacionesService,
    private readonly usuariosService: UsuariosService,
  ) {}

  async crear(publicacionId: string, usuarioId: string, mensaje: string) {
    // Lanza 400 (id inválido) o 404 (no existe o está dada de baja).
    await this.publicacionesService.buscarPorId(publicacionId);

    const creado = await this.comentarioModel.create({
      publicacionId,
      usuarioId,
      mensaje,
    });
    return conAutorUno(this.usuariosService, creado);
  }

  async editar(
    publicacionId: string,
    comentarioId: string,
    usuarioId: string,
    mensaje: string,
  ) {
    if (!Types.ObjectId.isValid(comentarioId)) {
      throw new BadRequestException('ID de comentario inválido');
    }
    await this.publicacionesService.buscarPorId(publicacionId);

    const comentario = await this.comentarioModel.findOne({
      _id: comentarioId,
      publicacionId,
    });
    if (!comentario) {
      throw new NotFoundException('Comentario no encontrado');
    }
    if (comentario.usuarioId !== usuarioId) {
      throw new ForbiddenException('Solo el autor puede editar su comentario');
    }

    comentario.mensaje = mensaje;
    comentario.modificado = true;
    await comentario.save();
    return conAutorUno(this.usuariosService, comentario);
  }

  async listar(publicacionId: string, limit: number, offset: number) {
    await this.publicacionesService.buscarPorId(publicacionId);

    const filtro = { publicacionId };
    const [items, total] = await Promise.all([
      this.comentarioModel
        .find(filtro)
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit)
        .exec(),
      this.comentarioModel.countDocuments(filtro).exec(),
    ]);

    return {
      items: await conAutor(this.usuariosService, items),
      total,
      limit,
      offset,
    };
  }
}
