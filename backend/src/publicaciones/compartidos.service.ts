/*
  CompartidosService (Sprint 6): la lógica de compartir una publicación con otro usuario y de listar las
  publicaciones que otros compartieron conmigo. Los controllers (siguiente paso) solo lo llaman.

  Dónde se usa:
  - Lo registra publicaciones.module.ts en providers.
  - Usa PublicacionesService.buscarPorId (valida id y que la publicación exista y esté activa) y
    UsuariosService (buscarPorId para validar al destinatario, buscarAutores para armar los nombres y fotos).
*/

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsuariosService } from '../usuarios/usuarios.service';
import { Compartido, CompartidoDocument } from './compartido.schema';
import { Publicacion, PublicacionDocument } from './publicacion.schema';
import { PublicacionesService } from './publicaciones.service';

// Forma de cada documento que devuelve el aggregate de listarCompartidas (el compartido + la publicación pegada).
interface RegistroCompartido {
  _id: Types.ObjectId;
  deUsuarioId: string;
  aUsuarioId: string;
  createdAt: Date;
  publicacion: Record<string, unknown> & { usuarioId: string };
}

// Forma del resultado de $facet: la página de items y, aparte, el total (una lista con un solo { cantidad }).
interface ResultadoFacet {
  items: RegistroCompartido[];
  total: Array<{ cantidad: number }>;
}

@Injectable()
export class CompartidosService {
  constructor(
    @InjectModel(Compartido.name)
    private readonly compartidoModel: Model<CompartidoDocument>,
    // Se inyecta el modelo de publicaciones solo para conocer el NOMBRE real de su colección (lo pide el $lookup).
    @InjectModel(Publicacion.name)
    private readonly publicacionModel: Model<PublicacionDocument>,
    private readonly publicaciones: PublicacionesService,
    private readonly usuarios: UsuariosService,
  ) {}

  /*
    compartir(publicacionId, deUsuarioId, aUsuarioId): registra que deUsuarioId (sale del token) le compartió la
    publicación a aUsuarioId (viene en el body).
    - 400 si falta alguno de los dos usuarios o si se la quiere compartir a sí mismo.
    - 400 / 404 si el id de la publicación no es válido o no existe / está dada de baja (lo resuelve buscarPorId).
    - 404 si el destinatario no existe o está deshabilitado.
    - 409 si esa persona ya le había compartido esa misma publicación a ese destinatario.
    Se puede compartir una publicación propia (tiene sentido compartir lo tuyo con otro).
  */
  async compartir(publicacionId: string, deUsuarioId: string, aUsuarioId: string) {
    if (!deUsuarioId) {
      throw new BadRequestException('Falta usuarioId');
    }
    if (!aUsuarioId) {
      throw new BadRequestException('Falta destinatarioId');
    }
    if (deUsuarioId === aUsuarioId) {
      throw new BadRequestException(
        'No podés compartirte una publicación a vos mismo',
      );
    }

    const publicacion = await this.publicaciones.buscarPorId(publicacionId);

    // buscarPorId de usuarios lanza un error de casteo si el id está mal formado, por eso se valida antes.
    const destinatario = Types.ObjectId.isValid(aUsuarioId)
      ? await this.usuarios.buscarPorId(aUsuarioId)
      : null;
    if (!destinatario || !destinatario.habilitado) {
      throw new NotFoundException('El usuario destinatario no existe');
    }

    const filtro = { publicacionId: publicacion._id, deUsuarioId, aUsuarioId };
    if (await this.compartidoModel.exists(filtro)) {
      throw new ConflictException(
        'Ya le compartiste esta publicación a ese usuario',
      );
    }

    try {
      return await this.compartidoModel.create(filtro);
    } catch (error) {
      // 11000 = clave duplicada: dos pedidos iguales casi a la vez pasaron el chequeo de arriba;
      // el índice único frena al segundo y acá se traduce a 409 en vez de dejar un error 500.
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException(
          'Ya le compartiste esta publicación a ese usuario',
        );
      }
      throw error;
    }
  }

  /*
    listarCompartidas(userId, limit, offset): las publicaciones que OTROS le compartieron a userId (sale del token),
    de la más reciente a la más vieja, cada una con quién la compartió.
    Devuelve { items, total, limit, offset }; cada item es { _id, compartidoPor, compartidoAt, publicacion }.

    Pasos del aggregate:
    - $match: solo los compartidos dirigidos a este usuario.
    - $lookup: pega la publicación completa (el nombre de su colección sale del modelo, no se escribe a mano).
    - $unwind: convierte esa lista de una publicación en un objeto. Si la publicación ya no existe, el compartido se descarta.
    - $match activo: las publicaciones dadas de baja no se muestran.
    - $sort: más recientes primero.
    - $facet: en una sola consulta trae la página (skip y limit) y el total, para que la paginación sea correcta
      aunque se hayan descartado compartidos de publicaciones dadas de baja.
    Si a un usuario le comparten la misma publicación dos personas distintas, aparece dos veces, una por cada quien la compartió.
  */
  async listarCompartidas(userId: string, limit = 10, offset = 0) {
    if (!userId) {
      throw new BadRequestException('Falta usuarioId');
    }

    const [resultado] = await this.compartidoModel
      .aggregate<ResultadoFacet>([
        { $match: { aUsuarioId: userId } },
        {
          $lookup: {
            from: this.publicacionModel.collection.name,
            localField: 'publicacionId',
            foreignField: '_id',
            as: 'publicacion',
          },
        },
        { $unwind: '$publicacion' },
        { $match: { 'publicacion.activo': true } },
        { $sort: { createdAt: -1, _id: -1 } },
        {
          $facet: {
            items: [{ $skip: Number(offset) }, { $limit: Number(limit) }],
            total: [{ $count: 'cantidad' }],
          },
        },
      ])
      .exec();

    const registros = resultado?.items ?? [];
    const total = resultado?.total?.[0]?.cantidad ?? 0;

    // Una sola consulta para todos los nombres y fotos: los de quienes compartieron y los autores de las publicaciones.
    const ids = [
      ...new Set(
        registros.flatMap((r) => [r.deUsuarioId, r.publicacion.usuarioId]),
      ),
    ];
    const autores = await this.usuarios.buscarAutores(ids);

    const items = registros.map((r) => ({
      _id: r._id,
      compartidoPor: autores.get(r.deUsuarioId) ?? null,
      compartidoAt: r.createdAt,
      publicacion: {
        ...r.publicacion,
        autor: autores.get(r.publicacion.usuarioId) ?? null,
      },
    }));

    return { items, total, limit: Number(limit), offset: Number(offset) };
  }
}
