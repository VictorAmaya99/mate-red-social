import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { ArchivoSubido, StorageService } from '../storage/storage.service';
import { UsuarioDocument } from '../usuarios/usuario.schema';
import { UsuariosService } from '../usuarios/usuarios.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AutenticacionService {
  constructor(
    private readonly usuarios: UsuariosService,
    private readonly storage: StorageService,
  ) {}

  async register(dto: RegisterDto, archivo?: ArchivoSubido) {
    if (dto.password !== dto.repetirPassword) {
      throw new BadRequestException('Las contraseñas no coinciden');
    }

    if (await this.usuarios.buscarPorIdentificador(dto.correo)) {
      throw new ConflictException('El correo ya está registrado');
    }
    if (await this.usuarios.buscarPorIdentificador(dto.nombreUsuario)) {
      throw new ConflictException('El nombre de usuario ya está en uso');
    }

    const hash = await bcrypt.hash(dto.password, 10);

    const imagenPerfil = archivo
      ? await this.storage.subirImagen(archivo, 'perfiles')
      : null;

    const usuario = await this.usuarios.crear({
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

    return this.sinPassword(usuario);
  }

  async login(dto: LoginDto) {
    const usuario = await this.usuarios.buscarPorIdentificador(
      dto.identificador,
    );
    const passwordOk = usuario
      ? await bcrypt.compare(dto.password, usuario.password)
      : false;

    if (!usuario || !passwordOk) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Sprint 4: acá se rechaza al usuario con habilitado === false.

    return this.sinPassword(usuario);
  }

  sinPassword(usuario: UsuarioDocument) {
    const { password: _omitido, ...resto } = usuario.toObject();
    return resto;
  }
}
