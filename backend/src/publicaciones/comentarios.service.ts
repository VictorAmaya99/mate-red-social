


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

//@Injectable(): Nest puede inyectarlo en otras clases (el controller lo recibe en su constructor).
@Injectable()
export class ComentariosService {
  constructor(
    @InjectModel(Comentario.name) //inyecta el modelo de Mongoose del schema Comentario, para hablar con la colección.
    private readonly comentarioModel: Model<ComentarioDocument>,
    private readonly publicacionesService: PublicacionesService, //PublicacionesService: se inyecta para comprobar que la publicación exista antes de operar.
  ) {}

  /*
  crear: llama a buscarPorId (lanza 400 sin el id es inválido, 404 si no existe) y cuando lo encuentra recién hace el create con publicación, usuario y mensaje.
  */
  async crear(publicacionId: string, usuarioId: string, mensaje: string) {
    // Lanza 400 (id inválido) o 404 (no existe o está dada de baja).
    await this.publicacionesService.buscarPorId(publicacionId);

    return this.comentarioModel.create({
      publicacionId,
      usuarioId,
      mensaje,
    });
  }

  /*
  editar:
  1. Valida el id del comentario con ypes.ObjectId.isValid.
  2. Verifica la publicación
  3. Busca el comentario por _id y publicacionId (404 si no está).
  4. Compara comentario.usuarioId !== usuarioId (403 si no es el autor).
  5. Cambia el mensaje, pone modificado = true y hace save() y retorna nuevo comentario.
  */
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
    return comentario;
  }

  /*
  listar: arma el filtro por publicación 
  */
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

    return { items, total, limit, offset };
  }
}
