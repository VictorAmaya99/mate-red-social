/*
  Pruebas unitarias de EstadisticasService para las tres consultas del Sprint 5: ingresosPorUsuario,
  visitasAMiPerfil y likesPorDia. No levantan Nest ni MongoDB: los modelos son mocks. Lo que se verifica es
  (1) que el pipeline de aggregate filtre como corresponde y (2) que el resultado salga con la forma que
  espera el frontend.
*/

import { jest } from '@jest/globals';
import { EstadisticasService } from './estadisticas.service';

type Fn = (...args: any[]) => any;

// Lapso de prueba: el 1 y el 2 de noviembre de 2026 (hasta es exclusivo, como arma armarRango).
const RANGO = {
  desde: new Date('2026-11-01T03:00:00.000Z'),
  hasta: new Date('2026-11-03T03:00:00.000Z'),
};

describe('EstadisticasService - Sprint 5', () => {
  let service: EstadisticasService;
  let publicacionModel: Record<string, any>;
  let usuarioModel: Record<string, any>;
  let ingresoModel: Record<string, any>;
  let visitaModel: Record<string, any>;
  let execUsuarios: jest.Mock<Fn>;

  beforeEach(() => {
    // Los métodos usan .find(...).select(...).lean().exec() para traer los nombres de usuario.
    execUsuarios = jest.fn<Fn>().mockResolvedValue([]);
    const lean = jest.fn<Fn>().mockReturnValue({ exec: execUsuarios });
    const select = jest.fn<Fn>().mockReturnValue({ lean });
    usuarioModel = { find: jest.fn<Fn>().mockReturnValue({ select }) };

    publicacionModel = { aggregate: jest.fn<Fn>().mockResolvedValue([]) };
    ingresoModel = { aggregate: jest.fn<Fn>().mockResolvedValue([]) };
    visitaModel = { aggregate: jest.fn<Fn>().mockResolvedValue([]) };

    // Orden del constructor: publicacionModel, comentarioModel, usuarioModel, ingresoModel, visitaModel
    // (comentarioModel no se usa en estos tests).
    service = new EstadisticasService(
      publicacionModel as any,
      {} as any,
      usuarioModel as any,
      ingresoModel as any,
      visitaModel as any,
    );
  });

  describe('ingresosPorUsuario', () => {
    it('filtra por el lapso y devuelve usuarioId, nombreUsuario y cantidad', async () => {
      ingresoModel.aggregate.mockResolvedValue([
        { _id: 'u1', cantidad: 3 },
        { _id: 'u2', cantidad: 1 },
      ]);
      execUsuarios.mockResolvedValue([{ _id: 'u1', nombreUsuario: 'ana' }]);

      const resultado = await service.ingresosPorUsuario(RANGO);

      const pipeline = ingresoModel.aggregate.mock.calls[0][0];
      expect(pipeline[0].$match.createdAt).toEqual({
        $gte: RANGO.desde,
        $lt: RANGO.hasta,
      });
      expect(resultado).toEqual([
        { usuarioId: 'u1', nombreUsuario: 'ana', cantidad: 3 },
        // u2 no se encontró en la colección de usuarios: se muestra un texto en vez de romper.
        { usuarioId: 'u2', nombreUsuario: 'Usuario eliminado', cantidad: 1 },
      ]);
    });

    it('devuelve una lista vacía si no hubo ingresos', async () => {
      expect(await service.ingresosPorUsuario(RANGO)).toEqual([]);
    });
  });

  describe('visitasAMiPerfil', () => {
    it('cuenta solo las visitas a ese perfil, sin las propias, dentro del lapso', async () => {
      visitaModel.aggregate.mockResolvedValue([
        { _id: '2026-11-01', cantidad: 2 },
        { _id: '2026-11-02', cantidad: 5 },
      ]);

      const resultado = await service.visitasAMiPerfil(RANGO, 'admin1');

      const filtro = visitaModel.aggregate.mock.calls[0][0][0].$match;
      expect(filtro.perfilId).toBe('admin1');
      expect(filtro.visitanteId).toEqual({ $ne: 'admin1' });
      expect(filtro.createdAt).toEqual({ $gte: RANGO.desde, $lt: RANGO.hasta });
      expect(resultado).toEqual([
        { fecha: '2026-11-01', cantidad: 2 },
        { fecha: '2026-11-02', cantidad: 5 },
      ]);
    });
  });

  describe('likesPorDia', () => {
    it('solo cuenta publicaciones activas, abre los likes y filtra por la fecha del like', async () => {
      publicacionModel.aggregate.mockResolvedValue([
        { _id: '2026-11-01', cantidad: 4 },
      ]);

      const resultado = await service.likesPorDia(RANGO);

      const pipeline = publicacionModel.aggregate.mock.calls[0][0];
      expect(pipeline[0]).toEqual({ $match: { activo: true } });
      expect(pipeline[1]).toEqual({ $unwind: '$likes' });
      expect(pipeline[2].$match['likes.createdAt']).toEqual({
        $gte: RANGO.desde,
        $lt: RANGO.hasta,
      });
      expect(resultado).toEqual([{ fecha: '2026-11-01', cantidad: 4 }]);
    });
  });
});
