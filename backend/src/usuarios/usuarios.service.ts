import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Usuario, UsuarioDocument } from './usuario.schema';

export interface Autor {
  id: string;
  nombreUsuario: string;
  nombre: string;
  apellido: string;
  imagenPerfil: string | null;
}

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<UsuarioDocument>,
  ) {}

  async crear(datos: Partial<Usuario>): Promise<UsuarioDocument> {
    const correo = datos.correo?.trim().toLowerCase();
    const existente = await this.usuarioModel
      .findOne({ $or: [{ correo }, { nombreUsuario: datos.nombreUsuario }] })
      .exec();

    if (existente) {
      throw new ConflictException(
        existente.correo === correo
          ? 'El correo ya está registrado'
          : 'El nombre de usuario ya está en uso',
      );
    }
    return this.usuarioModel.create({ ...datos, correo });
  }

  buscarPorIdentificador(identificador: string) {
    const valor = identificador.trim();
    return this.usuarioModel
      .findOne({ $or: [{ correo: valor.toLowerCase() }, { nombreUsuario: valor }] })
      .exec();
  }

  buscarPorId(id: string) {
    return this.usuarioModel.findById(id).exec();
  }

  // Devuelve un mapa id -> datos publicos del autor (nunca password ni correo).
  async buscarAutores(ids: string[]): Promise<Map<string, Autor>> {
    const validos = ids.filter((id) => Types.ObjectId.isValid(id));
    if (validos.length === 0) return new Map();

    const usuarios = await this.usuarioModel
      .find({ _id: { $in: validos } })
      .select('nombreUsuario nombre apellido imagenPerfil')
      .exec();

    return new Map(
      usuarios.map((u) => [
        u._id.toString(),
        {
          id: u._id.toString(),
          nombreUsuario: u.nombreUsuario,
          nombre: u.nombre,
          apellido: u.apellido,
          imagenPerfil: u.imagenPerfil ?? null,
        },
      ]),
    );
  }
}
