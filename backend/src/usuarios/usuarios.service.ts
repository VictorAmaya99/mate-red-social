import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { isValidObjectId, Model } from 'mongoose';
import { RegisterDto } from '../autenticacion/dto/register.dto';
import { ArchivoSubido, StorageService } from '../storage/storage.service';
import { Usuario, UsuarioDocument } from './usuario.schema';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<UsuarioDocument>,
    private readonly storage: StorageService,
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

  // Alta hecha por un administrador (puede definir el perfil). No devuelve token.
  async crearPorAdmin(dto: RegisterDto, archivo?: ArchivoSubido) {
    if (dto.password !== dto.repetirPassword) {
      throw new BadRequestException('Las contraseñas no coinciden');
    }
    if (await this.buscarPorIdentificador(dto.correo)) {
      throw new ConflictException('El correo ya está registrado');
    }
    if (await this.buscarPorIdentificador(dto.nombreUsuario)) {
      throw new ConflictException('El nombre de usuario ya está en uso');
    }

    const hash = await bcrypt.hash(dto.password, 10);
    const imagenPerfil = archivo
      ? await this.storage.subirImagen(archivo, 'perfiles')
      : null;

    const usuario = await this.crear({
      nombre: dto.nombre,
      apellido: dto.apellido,
      correo: dto.correo,
      nombreUsuario: dto.nombreUsuario,
      password: hash,
      fechaNacimiento: new Date(dto.fechaNacimiento),
      descripcion: dto.descripcion,
      imagenPerfil,
      perfil: dto.perfil ?? 'usuario',
    });

    const { password: _omitido, ...resto } = usuario.toObject();
    return resto;
  }

  // Baja lógica: el usuario queda deshabilitado, no se borra.
  deshabilitar(id: string) {
    return this.cambiarHabilitado(id, false);
  }

  // Alta lógica: rehabilita a un usuario deshabilitado.
  habilitar(id: string) {
    return this.cambiarHabilitado(id, true);
  }

  private async cambiarHabilitado(id: string, habilitado: boolean) {
    if (!isValidObjectId(id)) {
      throw new NotFoundException('Usuario no encontrado');
    }
    const usuario = await this.usuarioModel
      .findByIdAndUpdate(id, { habilitado }, { new: true })
      .select('-password')
      .lean()
      .exec();

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return usuario;
  }
}
