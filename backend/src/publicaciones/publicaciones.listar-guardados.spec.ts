/*
  Tests del listado con guardadas y orden por guardados (Sprint 6). Mismo estilo que publicaciones.service.spec.ts:
  el modelo de Mongoose es un objeto falso, asi que no se toca la base real.
*/
import { jest } from '@jest/globals';
import { PublicacionesService } from './publicaciones.service';

type Fn = (...args: any[]) => any;

describe('PublicacionesService - listar con guardados', () => {
  let service: PublicacionesService;
  let model: Record<string, any>;

  beforeEach(() => {
    // Cadena find().sort().skip().limit().exec()
    const consulta = {
      sort: jest.fn<Fn>().mockReturnThis(),
      skip: jest.fn<Fn>().mockReturnThis(),
      limit: jest.fn<Fn>().mockReturnThis(),
      exec: jest.fn<Fn>().mockResolvedValue([{ titulo: 'a' }]),
    };
    model = {
      find: jest.fn<Fn>().mockReturnValue(consulta),
      aggregate: jest.fn<Fn>().mockReturnValue({
        exec: jest.fn<Fn>().mockResolvedValue([{ titulo: 'b' }]),
      }),
      countDocuments: jest.fn<Fn>().mockReturnValue({
        exec: jest.fn<Fn>().mockResolvedValue(7),
      }),
    };
    const usuarios = {
      buscarAutores: jest.fn<Fn>().mockResolvedValue(new Map()),
    };
    service = new PublicacionesService(model as any, usuarios as any);
  });

  it('sin guardadasPor el filtro no incluye guardados', async () => {
    await service.listar({});

    expect(model.find).toHaveBeenCalledWith({ activo: true });
  });

  it('con guardadasPor filtra por las publicaciones guardadas por ese usuario (listado y total)', async () => {
    await service.listar({ guardadasPor: 'u1' });

    expect(model.find).toHaveBeenCalledWith({ activo: true, guardados: 'u1' });
    expect(model.countDocuments).toHaveBeenCalledWith({
      activo: true,
      guardados: 'u1',
    });
  });

  it('se puede combinar guardadasPor con el filtro por usuarioId', async () => {
    await service.listar({ guardadasPor: 'u1', usuarioId: 'autor1' });

    expect(model.find).toHaveBeenCalledWith({
      activo: true,
      usuarioId: 'autor1',
      guardados: 'u1',
    });
  });

  it('orden guardados usa aggregate y ordena por cantidadGuardados', async () => {
    const res = await service.listar({ orden: 'guardados', limit: 4, offset: 8 });

    expect(model.find).not.toHaveBeenCalled();
    const pipeline = model.aggregate.mock.calls[0][0] as any[];
    expect(pipeline[0]).toEqual({ $match: { activo: true } });
    expect(pipeline).toContainEqual({
      $sort: { cantidadGuardados: -1, createdAt: -1 },
    });
    expect(pipeline).toContainEqual({ $skip: 8 });
    expect(pipeline).toContainEqual({ $limit: 4 });
    expect(res.items).toEqual([{ titulo: 'b', autor: null }]);
    expect(res.total).toBe(7);
  });

  it('orden guardados cuenta como 0 las publicaciones sin el campo guardados', async () => {
    await service.listar({ orden: 'guardados' });

    const pipeline = model.aggregate.mock.calls[0][0] as any[];
    const etapa = pipeline.find((e) => e.$addFields);
    expect(etapa.$addFields.cantidadGuardados).toEqual({
      $size: { $ifNull: ['$guardados', []] },
    });
  });

  it('orden guardados respeta el filtro guardadasPor en el $match', async () => {
    await service.listar({ orden: 'guardados', guardadasPor: 'u1' });

    const pipeline = model.aggregate.mock.calls[0][0] as any[];
    expect(pipeline[0]).toEqual({ $match: { activo: true, guardados: 'u1' } });
  });

  it('orden likes sigue ordenando por cantidadLikes', async () => {
    await service.listar({ orden: 'likes' });

    const pipeline = model.aggregate.mock.calls[0][0] as any[];
    expect(pipeline).toContainEqual({
      $sort: { cantidadLikes: -1, createdAt: -1 },
    });
  });
});
