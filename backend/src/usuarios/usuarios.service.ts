import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Usuario, UsuarioDocument } from './usuario.schema';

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

  listar() {
    return this.usuarioModel
      .find()
      .select('-password')
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }
}
