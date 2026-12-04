/*
  Pruebas de AutenticacionService.register (seguridad). POST /auth/register es publico, asi que el rol NO puede
  venir del cliente: aunque mande perfil "administrador", la cuenta se crea siempre como "usuario". Los
  administradores se dan de alta solo por POST /usuarios, que exige ser administrador.
  Mismo estilo que los otros specs: se instancia con "new" y las dependencias son mocks (no se toca la base).
*/
import { jest } from '@jest/globals';
import { AutenticacionService } from './autenticacion.service';
import type { RegisterDto } from './dto/register.dto';

type Fn = (...args: any[]) => any;

describe('AutenticacionService - register (el rol no lo decide el cliente)', () => {
  let service: AutenticacionService;
  let usuarios: Record<string, any>;
  let jwt: Record<string, any>;

  // Un registro valido. "extra" permite pisar campos (por ejemplo, mandar perfil).
  function armarDto(extra: Partial<RegisterDto> = {}): RegisterDto {
    return {
      nombre: 'Ana',
      apellido: 'Paz',
      correo: 'ana@correo.com',
      nombreUsuario: 'ana',
      password: 'Clave1234',
      repetirPassword: 'Clave1234',
      fechaNacimiento: '1999-01-01',
      descripcion: 'hola',
      ...extra,
    } as RegisterDto;
  }

  beforeEach(() => {
    usuarios = {
      // Ni el correo ni el nombre de usuario existen todavia.
      buscarPorIdentificador: jest.fn<Fn>().mockResolvedValue(null),
      // crear devuelve lo que recibe, con la forma de un documento de Mongoose (_id y toObject()).
      crear: jest.fn<Fn>().mockImplementation(async (datos: any) => ({
        _id: { toString: () => 'id-nuevo' },
        ...datos,
        toObject: () => ({ ...datos }),
      })),
    };
    jwt = { signAsync: jest.fn<Fn>().mockResolvedValue('token-falso') };

    // Orden del constructor: usuarios, storage, jwt (el storage no se usa porque no se sube imagen).
    service = new AutenticacionService(usuarios as any, {} as any, jwt as any);
  });

  it('si el cliente manda perfil "administrador", igual se guarda "usuario"', async () => {
    await service.register(armarDto({ perfil: 'administrador' }));

    expect(usuarios.crear).toHaveBeenCalledWith(expect.objectContaining({ perfil: 'usuario' }));
    expect(usuarios.crear).not.toHaveBeenCalledWith(expect.objectContaining({ perfil: 'administrador' }));
  });

  it('si el cliente no manda perfil, se guarda "usuario"', async () => {
    await service.register(armarDto());

    expect(usuarios.crear).toHaveBeenCalledWith(expect.objectContaining({ perfil: 'usuario' }));
  });

  it('el token se firma con perfil "usuario" y la respuesta no incluye la contrasena', async () => {
    const respuesta = await service.register(armarDto({ perfil: 'administrador' }));

    expect(jwt.signAsync).toHaveBeenCalledWith(expect.objectContaining({ perfil: 'usuario' }));
    expect(respuesta.access_token).toBe('token-falso');
    expect(respuesta.usuario.perfil).toBe('usuario');
    expect(respuesta.usuario).not.toHaveProperty('password');
  });
});
