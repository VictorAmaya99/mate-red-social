/*
  Es el service de autenticación. Acá está la lógica: registrar, loguear, firmar tokens, autorizar y refrescar. El controller solo le pasa los datos.

  Dónde se usa:
  - Lo registra autenticacion.module.ts como provider.
  - Lo llama autenticacion.controller.ts (register, login, autorizar, refrescar).

*/

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt'; // JwtService (inyectado como this.jwt): viene de JwtModule y firma tokens con el secreto y los 15 minutos que se configuraron en el módulo.
import * as bcrypt from 'bcrypt'; //bcrypt: hashea y compara contraseñas.
import { ArchivoSubido, StorageService } from '../storage/storage.service';
import { UsuarioDocument } from '../usuarios/usuario.schema';
import { UsuariosService } from '../usuarios/usuarios.service'; ////UsuariosService: busca y crea usuarios.
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AutenticacionService {
  constructor(
    private readonly usuarios: UsuariosService, 
    private readonly storage: StorageService,
    private readonly jwt: JwtService, 
  ) {}

  /*
    register: valida que las contraseñas coincidan (400), que correo y usuario no existan (409), hashea con bcrypt.hash(password, 10), crea el usuario y devuelve lo mismo que el login (token + usuario).
  */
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
      // Seguridad: El registro publico SIEMPRE crea usuarios comunes. El rol NO se toma del cliente
      // (esta ruta es publica). Los administradores se dan de alta solo por
      // POST /usuarios, que exige ser administrador.
      perfil: 'usuario',
    });

    // Igual que el login: el registro devuelve el token y los datos del usuario.
    const access_token = await this.firmarToken(usuario);
    return { access_token, usuario: this.sinPassword(usuario) };
  }

  /*
    login:
    - Busca al usuario por correo o nombre de usuario.
    - Compara la contraseña con bcrypt.compare.
    - Si el usuario no existe o la contraseña es incorrecta, lanza el mismo 401 Credenciales inválidas. Así no se revela cuál de los dos falló. 
    - Si está bien, devuelve { access_token, usuario }.
  */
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

    // Luego de buscar al usuario por correo o nombre, compara la contraseña y verifica que el usuario exista y no sea 401.
    // Reción después revisa usuario.habiltado si esta en false salta el 403 ForbiddenException

    if (!usuario.habilitado) {
      throw new ForbiddenException(
        'Tu cuenta está deshabilitada. Contactá a un administrador.',
      );
    }

    /* 
      Llegado acá el login es exitoso (credenciales correctas y usuario habilitado).Se guarda un documento en la colección ingresos (usuarioId + fecha). Así un login fallido, o de un usuario deshabilitado, nunca suma. Es el dato de la estadística "cantidad de ingresos por usuario".      
    */
    await this.usuarios.registrarIngreso(usuario._id.toString());

    const access_token = await this.firmarToken(usuario);
    return { access_token, usuario: this.sinPassword(usuario) };
  }

  /*
    autorizar(usuarioId): busca al usuario por id y lo devuelve sin password. Si no existe, 401. Cumple "POST autorizar: si es válido devuelve los datos del usuario". El 401 por token inválido ya lo resolvió el guard antes de llegar acá.
  */
  async autorizar(usuarioId: string) {
    const usuario = await this.usuarios.buscarPorId(usuarioId);
    if (!usuario) {
      throw new UnauthorizedException('Usuario no encontrado');
    }
    return this.sinPassword(usuario);
  }

  /*
    refrescar(payload): firma un token nuevo con la misma payload. Como signAsync usa la configuración del módulo, vive otros 15 minutos. Devuelve { access_token }.
  */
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

  /*
    sinPassword: usa usuario.toObject() para pasar a objeto plano y le saca password con desestructuración, para no exponerla nunca.
  */
  sinPassword(usuario: UsuarioDocument) {
    const { password: _omitido, ...resto } = usuario.toObject();
    return resto;
  }

  /*
    firmarToken (privado): el único lugar donde se arma la payload del JWT: sub (id del usuario), correo, nombreUsuario y perfil. El perfil es el rol (usuario o administrador), así el token cumple "validar usuario y rol". No se pasa expiresIn porque ya lo define el módulo.

    Un solo lugar donde se arma la payload del JWT (vence a los 15 min, ver el módulo).
  */  
  private firmarToken(usuario: UsuarioDocument): Promise<string> {
    return this.jwt.signAsync({
      sub: usuario._id.toString(),
      correo: usuario.correo,
      nombreUsuario: usuario.nombreUsuario,
      perfil: usuario.perfil,
    });
  }
}
