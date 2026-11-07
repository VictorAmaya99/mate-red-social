import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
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
    private readonly jwt: JwtService,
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

    // Igual que el login: el registro devuelve el token y los datos del usuario.
    const access_token = await this.firmarToken(usuario);
    return { access_token, usuario: this.sinPassword(usuario) };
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

    // Se chequea después de validar la contraseña: así no se revela el estado
    // de la cuenta a quien no conoce las credenciales.
    if (!usuario.habilitado) {
      throw new ForbiddenException(
        'Tu cuenta está deshabilitada. Contactá a un administrador.',
      );
    }

    const access_token = await this.firmarToken(usuario);
    return { access_token, usuario: this.sinPassword(usuario) };
  }

  async autorizar(usuarioId: string) {
    const usuario = await this.usuarios.buscarPorId(usuarioId);
    if (!usuario) {
      throw new UnauthorizedException('Usuario no encontrado');
    }
    return this.sinPassword(usuario);
  }

  async refrescar(payload: {
    id: string;
    correo: string;
    nombreUsuario: string;
    perfil: 'usuario' | 'administrador';
  }) {
    const access_token = await this.jwt.signAsync({
      sub: payload.id,
      correo: payload.correo,
      nombreUsuario: payload.nombreUsuario,
      perfil: payload.perfil,
    });

    return { access_token };
  }

  sinPassword(usuario: UsuarioDocument) {
    const { password: _omitido, ...resto } = usuario.toObject();
    return resto;
  }

  // Un solo lugar donde se arma la payload del JWT (vence a los 15 min, ver el módulo).
  private firmarToken(usuario: UsuarioDocument): Promise<string> {
    return this.jwt.signAsync({
      sub: usuario._id.toString(),
      correo: usuario.correo,
      nombreUsuario: usuario.nombreUsuario,
      perfil: usuario.perfil,
    });
  }
}
