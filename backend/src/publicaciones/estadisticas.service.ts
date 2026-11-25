import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Usuario, UsuarioDocument } from '../usuarios/usuario.schema';
import { Comentario, ComentarioDocument } from './comentario.schema';
import { Publicacion, PublicacionDocument } from './publicacion.schema';
import type { RangoFechas } from './rango-fechas';

interface GrupoCantidad {
  _id: string;
  cantidad: number;
}

@Injectable()
export class EstadisticasService {
  constructor(
    @InjectModel(Publicacion.name)
    private readonly publicacionModel: Model<PublicacionDocument>,
    @InjectModel(Comentario.name)
    private readonly comentarioModel: Model<ComentarioDocument>,
    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<UsuarioDocument>,
  ) {}

  async publicacionesPorUsuario({ desde, hasta }: RangoFechas) {
    const grupos = await this.publicacionModel.aggregate<GrupoCantidad>([
      { $match: { activo: true, createdAt: { $gte: desde, $lt: hasta } } }, // $match: solo publicaciones activas dentro del lapso.
      { $group: { _id: '$usuarioId', cantidad: { $sum: 1 } } }, // $group: agrupa por usuario y cuenta cuántas tiene cada uno.
      { $sort: { cantidad: -1 } }, // $sort: de más a menos.
    ]);

    const usuarios = await this.usuarioModel
      .find({ _id: { $in: grupos.map((g) => g._id) } })
      .select('nombreUsuario')
      .lean()
      .exec();
    const nombres = new Map(
      usuarios.map((u) => [String(u._id), u.nombreUsuario]),
    );

    return grupos.map((g) => ({
      usuarioId: g._id,
      nombreUsuario: nombres.get(g._id) ?? 'Usuario eliminado',
      cantidad: g.cantidad,
    }));
  }

  async comentariosPorDia({ desde, hasta }: RangoFechas) {
    const excluidas = await this.idsPublicacionesDadasDeBaja();
    const grupos = await this.comentarioModel.aggregate<GrupoCantidad>([ // Usa aggregate, que arma una "línea de montaje": cada paso recibe el resultado del anterior.
      //  Primero obtiene los ids de las publicaciones dadas de baja.
      {
        $match: { // match: comentarios dentro del lapso y que no sean de esas publicaciones ($nin).
          createdAt: { $gte: desde, $lt: hasta },
          publicacionId: { $nin: excluidas },
        },
      },
      {
        $group: { // $group: agrupa por día, convirtiendo la fecha a texto AAAA-MM-DD en horario de Argentina.
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$createdAt',
              timezone: 'America/Argentina/Buenos_Aires',
            },
          },
          cantidad: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } }, // $sort: por fecha, de la más vieja a la más nueva.
    ]);

    return grupos.map((g) => ({ fecha: g._id, cantidad: g.cantidad }));
  }

  async comentariosPorPublicacion({ desde, hasta }: RangoFechas) {
    const excluidas = await this.idsPublicacionesDadasDeBaja();
    const grupos = await this.comentarioModel.aggregate<GrupoCantidad>([ // Usa aggregate, que arma una "línea de montaje": cada paso recibe el resultado del anterior.
      //  Mismo filtro que el anterior (sin publicaciones dadas de baja).
      {
        $match: { //$match: solo publicaciones activas dentro del lapso.
          createdAt: { $gte: desde, $lt: hasta },
          publicacionId: { $nin: excluidas },
        },
      },
      { $group: { _id: '$publicacionId', cantidad: { $sum: 1 } } }, // $group: agrupa por publicación y cuenta.
      { $sort: { cantidad: -1 } }, // $sort: de más a menos.
    ]);

    const publicaciones = await this.publicacionModel
      .find({ _id: { $in: grupos.map((g) => g._id) } })
      .select('titulo')
      .lean()
      .exec();
    const titulos = new Map(publicaciones.map((p) => [String(p._id), p.titulo]));

    return grupos.map((g) => ({
      publicacionId: g._id,
      titulo: titulos.get(g._id) ?? 'Publicación no disponible',
      cantidad: g.cantidad,
    }));
  }

  // Los comentarios de una publicación dada de baja no cuentan en las estadísticas.
  private async idsPublicacionesDadasDeBaja(): Promise<string[]> {
    const bajas = await this.publicacionModel
      .find({ activo: false })
      .select('_id')
      .lean()
      .exec();
    return bajas.map((p) => String(p._id));
  }
}
