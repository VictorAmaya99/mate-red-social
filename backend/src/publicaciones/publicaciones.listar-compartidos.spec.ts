/*
  Tests del orden "compartidos" en el listado (Sprint 6). Mismo estilo que publicaciones.listar-guardados.spec.ts:
  el modelo de Mongoose es un objeto falso, asi que no se toca la base real.
*/
import { jest } from '@jest/globals';
import { PublicacionesService } from './publicaciones.service';

type Fn = (...args: any[]) => any;

describe('PublicacionesService - listar con orden compartidos', () => {
  let service: PublicacionesService;
  let model: Record<string, any>;

  beforeEach(() => {
    // Cadena find().sort().skip().limit().exec() (para el orden por fecha)
    const consulta = {
      sort: jest.fn<Fn>().mockReturnThis(),
      skip: jest.fn<Fn>().mockReturnThis(),
      limit: jest.fn<Fn>().mockReturnThis(),
      exec: jest.fn<Fn>().mockResolvedValue([{ titulo: 'a' }]),
    };
    model = {
      find: jest.fn<Fn>().mockReturnValue(consulta),
      aggregate: jest.fn<Fn>().mockReturnValue({
        exec: jest.fn<Fn>().mockResolvedValue([{ titulo: 'c' }]),
      }),
      countDocuments: jest.fn<Fn>().mockReturnValue({
        exec: jest.fn<Fn>().mockResolvedValue(5),
      }),
    };
    const usuarios = {
      buscarAutores: jest.fn<Fn>().mockResolvedValue(new Map()),
    };
    service = new PublicacionesService(model as any, usuarios as any);
  });

  // Ayuda: devuelve el pipeline con el que se llamo a aggregate.
  const pipelineUsado = () => model.aggregate.mock.calls[0][0] as any[];

  it('usa aggregate (no find) y devuelve items, total, limit y offset', async () => {
    const res = await service.listar({ orden: 'compartidos', limit: 4, offset: 8 });

    expect(model.find).not.toHaveBeenCalled();
    expect(pipelineUsado()[0]).toEqual({ $match: { activo: true } });
    expect(res.items).toEqual([{ titulo: 'c', autor: null }]);
    expect(res.total).toBe(5);
    expect(res.limit).toBe(4);
    expect(res.offset).toBe(8);
  });

  it('hace $lookup a la coleccion compartidos por publicacionId', async () => {
    await service.listar({ orden: 'compartidos' });

    expect(pipelineUsado()).toContainEqual({
      $lookup: {
        from: 'compartidos',
        localField: '_id',
        foreignField: 'publicacionId',
        as: '_compartidos',
      },
    });
  });

  it('cuenta las veces compartida con $size en cantidadCompartidas', async () => {
    await service.listar({ orden: 'compartidos' });

    const etapa = pipelineUsado().find((e) => e.$addFields);
    expect(etapa.$addFields.cantidadCompartidas).toEqual({ $size: '$_compartidos' });
  });

  it('quita el array _compartidos (no debe filtrarse quien compartio a quien) antes de ordenar', async () => {
    await service.listar({ orden: 'compartidos' });

    const pipeline = pipelineUsado();
    const iLookup = pipeline.findIndex((e) => e.$lookup);
    const iAddFields = pipeline.findIndex((e) => e.$addFields);
    const iProject = pipeline.findIndex((e) => e.$project);
    const iSort = pipeline.findIndex((e) => e.$sort);

    expect(pipeline[iProject]).toEqual({ $project: { _compartidos: 0 } });
    // El orden de las etapas importa: primero se une y se cuenta, despues se oculta, despues se ordena.
    expect(iLookup).toBeLessThan(iAddFields);
    expect(iAddFields).toBeLessThan(iProject);
    expect(iProject).toBeLessThan(iSort);
  });

  it('ordena por cantidadCompartidas desc (desempate por fecha) y pagina con skip y limit', async () => {
    await service.listar({ orden: 'compartidos', limit: 4, offset: 8 });

    const pipeline = pipelineUsado();
    expect(pipeline).toContainEqual({
      $sort: { cantidadCompartidas: -1, createdAt: -1 },
    });
    expect(pipeline).toContainEqual({ $skip: 8 });
    expect(pipeline).toContainEqual({ $limit: 4 });
  });

  it('respeta los filtros guardadasPor y usuarioId en el $match (y en el total)', async () => {
    await service.listar({
      orden: 'compartidos',
      guardadasPor: 'u1',
      usuarioId: 'autor1',
    });

    const filtroEsperado = { activo: true, usuarioId: 'autor1', guardados: 'u1' };
    expect(pipelineUsado()[0]).toEqual({ $match: filtroEsperado });
    expect(model.countDocuments).toHaveBeenCalledWith(filtroEsperado);
  });

  it('los otros ordenes no cambian: likes y guardados no usan $lookup y fecha sigue con find', async () => {
    await service.listar({ orden: 'likes' });
    await service.listar({ orden: 'guardados' });

    for (const llamada of model.aggregate.mock.calls) {
      expect((llamada[0] as any[]).some((e) => e.$lookup)).toBe(false);
    }

    await service.listar({ orden: 'fecha' });
    expect(model.find).toHaveBeenCalledTimes(1);
  });
});
