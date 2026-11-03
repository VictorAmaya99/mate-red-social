import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Publicacion, PublicacionDocument } from './publicacion.schema';

@Injectable()
export class PublicacionesService {
  constructor(
    @InjectModel(Publicacion.name)
    private readonly publicacionModel: Model<PublicacionDocument>,
  ) {}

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

    return this.publicacionModel.create({
      titulo: dto.titulo.trim(),
      mensaje: dto.mensaje.trim(),
      imagen: dto.imagen ?? null,
      usuarioId: dto.usuarioId,
      activo: true,
      likes: [],
    });
  }

  async listar({
    usuarioId,
    limit = 10,
    offset = 0,
    orden = 'fecha',
  }: {
    usuarioId?: string;
    limit?: number;
    offset?: number;
    orden?: 'fecha' | 'likes';
  }) {
    const filtro: Record<string, unknown> = { activo: true };
    if (usuarioId) filtro.usuarioId = usuarioId;

    const publicaciones =
      orden === 'likes'
        ? await this.publicacionModel
            .aggregate([
              { $match: filtro },
              {
                $addFields: {
                  cantidadLikes: { $size: { $ifNull: ['$likes', []] } },
                },
              },
              { $sort: { cantidadLikes: -1, createdAt: -1 } },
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

    return { items: publicaciones, total, limit: Number(limit), offset: Number(offset) };
  }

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

  async eliminar(id: string, usuarioId: string) {
    const publicacion = await this.buscarPorId(id);

    if (publicacion.usuarioId !== usuarioId) {
      throw new BadRequestException('No podés borrar una publicación ajena');
    }

    publicacion.activo = false;
    publicacion.eliminadoAt = new Date();
    await publicacion.save();

    return publicacion;
  }

  async toggleLike(publicacionId: string, userId: string) {
    if (!userId) {
      throw new BadRequestException('Falta usuarioId');
    }

    const publicacion = await this.buscarPorId(publicacionId);
    const yaDioLike = publicacion.likes.some((like) => like.userId === userId);

    if (yaDioLike) {
      publicacion.likes = publicacion.likes.filter((like) => like.userId !== userId);
    } else {
      publicacion.likes.push({ userId, createdAt: new Date() });
    }

    await publicacion.save();
    return publicacion;
  }
}
