/*
  Dónde se usa:
  - Quien llama a buscarAutores es con-autor.ts, a través de UsuariosService. Es el próximo archivo.
  - conAutor y conAutorUno los importan publicaciones.service.ts y comentarios.service.ts.
  - UsuariosModule exporta UsuariosService y PublicacionesModule importa UsuariosModule. Por eso UsuariosService no aparece en los providers de publicaciones.
*/

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { isValidObjectId, Model, Types } from 'mongoose';
import { RegisterDto } from '../autenticacion/dto/register.dto';
import { ArchivoSubido, StorageService } from '../storage/storage.service';
import { Ingreso, IngresoDocument } from './ingreso.schema'; // tipo y nombre del modelo de ingresos
import { Usuario, UsuarioDocument } from './usuario.schema';
import { Visita, VisitaDocument } from './visita.schema'; // tipo y nombre del modelo de visitas

/*
  Define la forma del autor público: id, nombreUsuario, nombre, apellido e imagenPerfil (que puede ser null).
  Es solo un tipo de TypeScript. No existe en tiempo de ejecución, solo ayuda al compilador.
*/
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
    private readonly storage: StorageService,
    // Modelos nuevos del Sprint 5. Nest los inyecta porque UsuariosModule los registró en forFeature.
    @InjectModel(Ingreso.name)
    private readonly ingresoModel: Model<IngresoDocument>, // colección ingresos (logins)
    @InjectModel(Visita.name)
    private readonly visitaModel: Model<VisitaDocument>, // colección visitas a perfiles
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
      .find() // Trae todos los usuarios.
      .select('-password') // excluye el campo password. El guion significa "todo menos este".
      .sort({ createdAt: -1 }) // los ordena por fecha de creación, del más nuevo al más viejo.
      .lean() // devuelve objetos simples en vez de documentos de Mongoose.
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
  // No borra: pone habilitado = false.
  deshabilitar(id: string) {
    return this.cambiarHabilitado(id, false);
  }

  // Alta lógica: rehabilita a un usuario deshabilitado. 
  // llama a cambiarHabilitado(id, true)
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

  /*
    - registrarIngreso(usuarioId): guarda un documento en la colección ingresos con el id del usuario y la fecha. 
    - Lo llama AutenticacionService.login solo cuando el login fue exitoso.
    - Alimenta la estadística "cantidad de ingresos por usuario".
  */
  async registrarIngreso(usuarioId: string): Promise<void> {
    await this.ingresoModel.create({ usuarioId });
  }

  /*
    perfilPublico(id, visitanteId): 
    sirve para pedir datos públicos de otro usuario y contar la visita.
  */
  async perfilPublico(id: string, visitanteId: string) {
    // isValidObjectId evita que Mongoose lance un error de cast con ids mal formados.
    if (!isValidObjectId(id)) {
      throw new NotFoundException('Usuario no encontrado');
    }
    const usuario = await this.usuarioModel
      .findById(id)
      // select: permite que solo los campos públicos aparezcan al listarlos explícitamente, password y correo nunca salen de la base.
      .select('nombre apellido nombreUsuario descripcion fechaNacimiento imagenPerfil perfil createdAt')
      .lean() // objeto simple en vez de documento de Mongoose
      .exec();

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }
    // Solo cuenta como visita si el que mira no es el dueño del perfil.
    if (id !== visitanteId) {
      await this.visitaModel.create({ perfilId: id, visitanteId });
    }
    return usuario;
  }

  // Devuelve un mapa id -> datos publicos del autor (nunca password ni correo).
  async buscarAutores(ids: string[]): Promise<Map<string, Autor>> {
    const validos = ids.filter((id) => Types.ObjectId.isValid(id)); //Filtra los ids con Types.ObjectId.isValid. Los datos viejos pueden tener un usuarioId que no es un ObjectId válido, y consultarlo con $in rompería
    if (validos.length === 0) return new Map(); //Si no quedó ningún id válido, devuelve un mapa vacío y ni consulta a la base.

    const usuarios = await this.usuarioModel
      // $in trae a esos usuarios, seleccionando solo los campos públicos, así nunca salen password ni correo.
      .find({ _id: { $in: validos } })
      .select('nombreUsuario nombre apellido imagenPerfil') // Trae solo esos campos (más el _id, que viene siempre). Por eso el password y el correo no salen de la base.
      .exec();

    // Devuelve un Map de id a autor para poder buscar rápido. Así son dos consultas por página en lugar de una por cada item.
    return new Map(
      usuarios.map((u) => [
        u._id.toString(),
        {
          id: u._id.toString(),
          nombreUsuario: u.nombreUsuario,
          nombre: u.nombre,
          apellido: u.apellido,
          imagenPerfil: u.imagenPerfil ?? null, // imagenPerfil ?? null. Si el usuario no tiene foto, devuelve null en vez de undefined.
        },
      ]),
    );
  }

  /*
    Sprint 6 - listarParaCompartir(excluirId): la lista de usuarios entre los que se puede elegir a quien compartirle
    una publicacion. Cualquier usuario logueado la puede pedir (GET /perfiles), por eso devuelve SOLO datos publicos
    (id, nombreUsuario, nombre, apellido, imagenPerfil): nunca correo ni password.
    - Solo habilitados. Se usa { $ne: false } y no { habilitado: true } para no dejar afuera a usuarios viejos que
      todavia no tienen el campo.
    - Se excluye a quien pide (no tiene sentido compartirse algo a uno mismo). El id se valida antes: un id mal
      formado en un filtro _id haria fallar la consulta.
    - Orden alfabetico por nombre de usuario, para que el selector sea facil de recorrer.
  */
  async listarParaCompartir(excluirId: string): Promise<Autor[]> {
    const filtro: Record<string, unknown> = { habilitado: { $ne: false } };
    if (Types.ObjectId.isValid(excluirId)) {
      filtro._id = { $ne: excluirId };
    }

    const usuarios = await this.usuarioModel
      .find(filtro)
      .select('nombreUsuario nombre apellido imagenPerfil')
      .sort({ nombreUsuario: 1 })
      .lean()
      .exec();

    return usuarios.map((u) => ({
      id: u._id.toString(),
      nombreUsuario: u.nombreUsuario,
      nombre: u.nombre,
      apellido: u.apellido,
      imagenPerfil: u.imagenPerfil ?? null,
    }));
  }
}
