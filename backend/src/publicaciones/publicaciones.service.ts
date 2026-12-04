import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsuariosService } from '../usuarios/usuarios.service';
import { Publicacion, PublicacionDocument } from './publicacion.schema';
import { conAutor, conAutorUno } from './con-autor';

@Injectable()
export class PublicacionesService {
  constructor(
    @InjectModel(Publicacion.name)
    private readonly publicacionModel: Model<PublicacionDocument>,
    private readonly usuariosService: UsuariosService,
  ) {}

  /*
    Los métodos crear, agregarLike y quitarLike: terminan con conAutorUno(this.usuariosService, ...). Devuelven la publicación con su autor. Si no, al dar me gusta la tarjeta se quedaría sin autor.
  */
  async crear(dto: {
    titulo: string;
    mensaje: string;
    imagen?: string | null;
    usuarioId: string;
  }) {
    if (!dto.titulo?.trim()) {
      throw new BadRequestException('El título es obligatorio');
    }
    if (!dto.mensaje?.trim()) {
      throw new BadRequestException('El mensaje es obligatorio');
    }
    if (!dto.usuarioId) {
      throw new BadRequestException('Falta el usuarioId');
    }

    const creada = await this.publicacionModel.create({
      titulo: dto.titulo.trim(),
      mensaje: dto.mensaje.trim(),
      imagen: dto.imagen ?? null,
      usuarioId: dto.usuarioId,
      activo: true,
      likes: [],
    });
    return conAutorUno(this.usuariosService, creada);
  }

  async listar({
  // listar: trae las publicaciones de la página y al final hace conAutor(this.usuariosService, publicaciones). Sirve para las dos ramas (orden por fecha y por me gusta), porque la llamada está después del if. Devuelve { items, total, limit, offset }.
    usuarioId,
    limit = 10,
    offset = 0,
    orden = 'fecha',
    guardadasPor,
  }: {
    usuarioId?: string;
    limit?: number;
    offset?: number;
    orden?: 'fecha' | 'likes' | 'guardados' | 'compartidos';
    guardadasPor?: string; // Sprint 6: si viene, solo publicaciones guardadas por ese usuario
  }) {
    const filtro: Record<string, unknown> = { activo: true }; //filtra solo las publicaciones activas
    if (usuarioId) filtro.usuarioId = usuarioId;
    // Sprint 6: en Mongo { guardados: 'u1' } sobre un array significa "el array contiene u1".
    if (guardadasPor) filtro.guardados = guardadasPor;

    // Sprint 6: con aggregate se ordena por un contador calculado. Segun el orden pedido es la cantidad de
    // likes o la de guardados (el desempate sigue siendo la fecha, mas nueva primero).
    const campoOrden = orden === 'guardados' ? 'cantidadGuardados' : 'cantidadLikes';

    const publicaciones =
      // Sprint 6 - orden "compartidos": se cuentan los documentos de la coleccion "compartidos" de cada publicacion.
      // El nombre "compartidos" es fijo (lo define el schema Compartido), por eso se puede escribir a mano en el $lookup.
      orden === 'compartidos'
        ? await this.publicacionModel
            .aggregate([
              { $match: filtro },
              { $lookup: { from: 'compartidos', localField: '_id', foreignField: 'publicacionId', as: '_compartidos' } },
              { $addFields: { cantidadCompartidas: { $size: '$_compartidos' } } },
              // Se quita el array auxiliar: traeria quien le compartio a quien y no debe salir en la respuesta.
              { $project: { _compartidos: 0 } },
              { $sort: { cantidadCompartidas: -1, createdAt: -1 } },
              { $skip: Number(offset) },
              { $limit: Number(limit) },
            ])
            .exec()
        : orden === 'likes' || orden === 'guardados'
        ? await this.publicacionModel
            .aggregate([
              { $match: filtro },
              {
                $addFields: {
                  cantidadLikes: { $size: { $ifNull: ['$likes', []] } },
                  // $ifNull: las publicaciones viejas no tienen el campo guardados; cuentan como 0.
                  cantidadGuardados: { $size: { $ifNull: ['$guardados', []] } },
                },
              },
              { $sort: { [campoOrden]: -1, createdAt: -1 } },
              { $skip: Number(offset) },
              { $limit: Number(limit) },
            ])
            .exec()
        : await this.publicacionModel
            .find(filtro)
            .sort({ createdAt: -1 })
            .skip(Number(offset))
            .limit(Number(limit))
            .exec();

    const total = await this.publicacionModel.countDocuments(filtro).exec();

    const items = await conAutor(this.usuariosService, publicaciones);
    return { items, total, limit: Number(limit), offset: Number(offset) };
  }

  // buscarPorId: no cambia. Devuelve el documento de Mongoose, porque eliminar, los likes y ComentariosService lo necesitan para hacer .save() o comprobar que existe.
  async buscarPorId(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID inválido');
    }

    const publicacion = await this.publicacionModel.findOne({
      _id: id,
      activo: true,
    });

    if (!publicacion) {
      throw new NotFoundException('Publicación no encontrada');
    }

    return publicacion;
  }

  // obtenerConAutor(id): método nuevo para el detalle. Llama a buscarPorId y le agrega el autor con conAutorUno.
  async obtenerConAutor(id: string) {
    const publicacion = await this.buscarPorId(id);
    return conAutorUno(this.usuariosService, publicacion);
  }

  async eliminar(id: string, usuarioId: string) {
    if (!usuarioId) {
      throw new BadRequestException('Falta el usuarioId');
    }

    const solicitante = Types.ObjectId.isValid(usuarioId)
      ? await this.usuariosService.buscarPorId(usuarioId)
      : await this.usuariosService.buscarPorIdentificador(usuarioId);

    if (!solicitante) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const publicacion = await this.buscarPorId(id);
    const esCreador = publicacion.usuarioId === solicitante._id.toString();
    const esAdministrador = solicitante.perfil === 'administrador';

    if (!esCreador && !esAdministrador) {
      throw new ForbiddenException('Solo el creador o un administrador puede eliminar esta publicación');
    }

    publicacion.activo = false;
    publicacion.eliminadoAt = new Date();
    await publicacion.save();

    return publicacion;
  }

  async agregarLike(publicacionId: string, userId: string) {
    if (!userId) {
      throw new BadRequestException('Falta usuarioId');
    }

    const publicacion = await this.buscarPorId(publicacionId);
    if (publicacion.likes.some((like) => like.userId === userId)) {
      throw new ConflictException('Ya diste me gusta a esta publicación');
    }

    publicacion.likes.push({ userId, createdAt: new Date() });
    await publicacion.save();
    return conAutorUno(this.usuariosService, publicacion);
  }

  async quitarLike(publicacionId: string, userId: string) {
    if (!userId) {
      throw new BadRequestException('Falta usuarioId');
    }

    const publicacion = await this.buscarPorId(publicacionId);
    const likesActualizados = publicacion.likes.filter(
      (like) => like.userId !== userId,
    );

    if (likesActualizados.length === publicacion.likes.length) {
      throw new NotFoundException('No habías dado me gusta a esta publicación');
    }

    publicacion.likes = likesActualizados;
    await publicacion.save();
    return conAutorUno(this.usuariosService, publicacion);
  }

  /*
    Sprint 6 - guardar(publicacionId, userId): agrega el id del usuario (sale del token) al array guardados.
    - 400 si falta el usuario, 400 si el id no es valido, 404 si no existe o esta dada de baja (lo resuelve buscarPorId).
    - 409 si ya la habia guardado (misma regla que los me gusta).
    Devuelve la publicacion con su autor, asi la tarjeta se actualiza sin pedir nada mas.
  */
  async guardar(publicacionId: string, userId: string) {
    if (!userId) {
      throw new BadRequestException('Falta usuarioId');
    }

    const publicacion = await this.buscarPorId(publicacionId);
    if (publicacion.guardados.includes(userId)) {
      throw new ConflictException('Ya guardaste esta publicación');
    }

    publicacion.guardados.push(userId);
    await publicacion.save();
    return conAutorUno(this.usuariosService, publicacion);
  }

  /*
    Sprint 6 - quitarGuardado(publicacionId, userId): saca el id del usuario del array guardados.
    - 404 si el usuario no la tenia guardada (no hay nada que quitar), igual que quitarLike.
    Solo quita el id de ESE usuario: los guardados de los demas no se tocan.
  */
  async quitarGuardado(publicacionId: string, userId: string) {
    if (!userId) {
      throw new BadRequestException('Falta usuarioId');
    }

    const publicacion = await this.buscarPorId(publicacionId);
    const restantes = publicacion.guardados.filter((id) => id !== userId);

    if (restantes.length === publicacion.guardados.length) {
      throw new NotFoundException('No tenías guardada esta publicación');
    }

    publicacion.guardados = restantes;
    await publicacion.save();
    return conAutorUno(this.usuariosService, publicacion);
  }
}
