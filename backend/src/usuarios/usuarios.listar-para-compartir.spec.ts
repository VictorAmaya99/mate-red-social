/*
  Pruebas de UsuariosService.listarParaCompartir (Sprint 6). Mismo estilo que usuarios.service.spec.ts:
  se instancia con "new" y el modelo de Mongoose es un mock, asi que no se toca la base real.
*/
import { jest } from '@jest/globals';
import { UsuariosService } from './usuarios.service';

const ID_YO = '507f1f77bcf86cd799439011'; // un ObjectId valido: quien pide la lista
const ID_ANA = '507f1f77bcf86cd799439022';

type Fn = (...args: any[]) => any;

describe('UsuariosService - listarParaCompartir', () => {
  let service: UsuariosService;
  let usuarioModel: Record<string, any>;
  let select: jest.Mock<Fn>;
  let sort: jest.Mock<Fn>;
  let exec: jest.Mock<Fn>;

  beforeEach(() => {
    // La consulta arma find().select().sort().lean().exec(); se mockea cada eslabon para poder inspeccionarlo.
    exec = jest.fn<Fn>().mockResolvedValue([
      {
        _id: ID_ANA,
        nombreUsuario: 'ana',
        nombre: 'Ana',
        apellido: 'Paz',
        imagenPerfil: 'http://foto/ana.jpg',
      },
      { _id: '507f1f77bcf86cd799439033', nombreUsuario: 'beto', nombre: 'Beto', apellido: 'Gil' },
    ]);
    const lean = jest.fn<Fn>().mockReturnValue({ exec });
    sort = jest.fn<Fn>().mockReturnValue({ lean });
    select = jest.fn<Fn>().mockReturnValue({ sort });
    usuarioModel = { find: jest.fn<Fn>().mockReturnValue({ select }) };

    // Orden del constructor: usuarioModel, storage, ingresoModel, visitaModel (solo se usa el primero).
    service = new UsuariosService(usuarioModel as any, {} as any, {} as any, {} as any);
  });

  it('filtra solo habilitados (incluye a los viejos sin el campo) y excluye a quien pide', async () => {
    await service.listarParaCompartir(ID_YO);

    expect(usuarioModel.find).toHaveBeenCalledWith({
      habilitado: { $ne: false },
      _id: { $ne: ID_YO },
    });
  });

  it('si el id de quien pide no es valido, no lo usa en el filtro (evita un error de casteo)', async () => {
    await service.listarParaCompartir('no-es-un-id');

    expect(usuarioModel.find).toHaveBeenCalledWith({ habilitado: { $ne: false } });
  });

  it('trae solo campos publicos y ordena por nombre de usuario', async () => {
    await service.listarParaCompartir(ID_YO);

    expect(select).toHaveBeenCalledWith('nombreUsuario nombre apellido imagenPerfil');
    expect(sort).toHaveBeenCalledWith({ nombreUsuario: 1 });
  });

  it('devuelve la forma publica (id, nombreUsuario, nombre, apellido, imagenPerfil) y null si no hay foto', async () => {
    const res = await service.listarParaCompartir(ID_YO);

    expect(res).toEqual([
      {
        id: ID_ANA,
        nombreUsuario: 'ana',
        nombre: 'Ana',
        apellido: 'Paz',
        imagenPerfil: 'http://foto/ana.jpg',
      },
      {
        id: '507f1f77bcf86cd799439033',
        nombreUsuario: 'beto',
        nombre: 'Beto',
        apellido: 'Gil',
        imagenPerfil: null,
      },
    ]);
  });
});
