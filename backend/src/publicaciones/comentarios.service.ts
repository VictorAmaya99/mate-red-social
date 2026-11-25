/*
 Archivo que sirve como service de los comentarios. Valida, consulta a Mongo, decide los errores y arma lo que se devuelve. El controller solo le pasa los datos. (3)

 Donde se usa:
 - Lo registra publicaciones.module.ts como provider.
 - Lo llama comentarios.controller.ts.
 - Usa comentario.schema.ts, PublicacionesService, UsuariosService y con-autor.ts.
 - PublicacionesModule ya importaba UsuariosModule, por eso no hubo que tocar módulos.
*/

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

// @Injectable(): Nest puede inyectarlo (El controller lo recine en su constructor)
@Injectable() 
export class ComentariosService {
  constructor(
    @InjectModel(Comentario.name) //Inyecta el modelo de Mongoose para hablar con la colección de comentarios.(3)
    private readonly comentarioModel: Model<ComentarioDocument>,
    private readonly publicacionesService: PublicacionesService, //Compueba que la publicación exista antes de operar.(3)
    private readonly usuariosService: UsuariosService, // Busca los datos del autor(3)
  ) {}

  /*
  crear: buscarPorId lanza 400 (id inválido) o 404 (no existe o dada de baja). Después hace create y devuelve el comentario con su autor mediante conAutorUno. La fecha la pone timestamps: true del schema.(3)
  */
  async crear(publicacionId: string, usuarioId: string, mensaje: string) {
   
    await this.publicacionesService.buscarPorId(publicacionId);

    const creado = await this.comentarioModel.create({
      publicacionId,
      usuarioId,
      mensaje,
    });
    return conAutorUno(this.usuariosService, creado); //guarda el comentario y termina con conAutorUno(...). Así el comentario recién creado ya trae nombre y foto.
  }

  /*
    editar:
    - Valida el id del comentario.
    - Verifica la publicación.
    - Busca el comentario por _id y publicacionId (404 si no está).
    - Compara comentario.usuarioId !== usuarioId (403 si no es el autor). Esto es autorización.
    - Cambia el mensaje, pone modificado = true, save() y devuelve el comentario con autor.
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
    return conAutorUno(this.usuariosService, comentario); // guarda el comentario editado y termina con conAutorUno(...). Así el comentario trae nombre y foto.
  }

  /*
    listar: on Promise.all corre en paralelo la página (sort más recientes primero, skip(offset), limit(limit)) y el total (countDocuments). Luego conAutor agrega el autor a cada item de la página. Devuelve { items, total, limit, offset }.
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

    return {
      items: await conAutor(this.usuariosService, items), // le agrega el autor a cada comentario de la página.
      total,
      limit,
      offset,
    };
  }
}
