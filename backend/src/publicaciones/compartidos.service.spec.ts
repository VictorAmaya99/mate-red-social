/*
  Tests de CompartidosService (Sprint 6). Los modelos de Mongoose y los otros services son objetos falsos,
  asi que no se toca la base real. Se verifica la logica: validaciones, status (via excepciones) y armado del listado.
*/
import { jest } from '@jest/globals';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { CompartidosService } from './compartidos.service';

const ID_PUB = '507f1f77bcf86cd799439011';
const ID_DE = '507f1f77bcf86cd799439012';
const ID_A = '507f1f77bcf86cd799439013';

type Fn = (...args: any[]) => any;

describe('CompartidosService', () => {
  let service: CompartidosService;
  let compartidoModel: Record<string, any>;
  let publicacionModel: Record<string, any>;
  let publicaciones: Record<string, any>;
  let usuarios: Record<string, any>;
  const objectIdPub = new Types.ObjectId(ID_PUB);

  beforeEach(() => {
    compartidoModel = {
      exists: jest.fn<Fn>().mockResolvedValue(null),
      create: jest.fn<Fn>().mockImplementation(async (datos: any) => ({ _id: 'c1', ...datos })),
      aggregate: jest.fn<Fn>(),
    };
    // El modelo de publicaciones solo aporta el nombre real de su coleccion (Mongoose la llama "publicacions").
    publicacionModel = { collection: { name: 'publicacions' } };
    publicaciones = {
      buscarPorId: jest.fn<Fn>().mockResolvedValue({ _id: objectIdPub }),
    };
    usuarios = {
      buscarPorId: jest.fn<Fn>().mockResolvedValue({ _id: ID_A, habilitado: true }),
      buscarAutores: jest.fn<Fn>().mockResolvedValue(new Map()),
    };
    service = new CompartidosService(
      compartidoModel as any,
      publicacionModel as any,
      publicaciones as any,
      usuarios as any,
    );
  });

  describe('compartir', () => {
    it('lanza 400 si falta el usuario que comparte', async () => {
      await expect(service.compartir(ID_PUB, '', ID_A)).rejects.toThrow(BadRequestException);
      expect(compartidoModel.create).not.toHaveBeenCalled();
    });

    it('lanza 400 si falta el destinatario', async () => {
      await expect(service.compartir(ID_PUB, ID_DE, '')).rejects.toThrow(BadRequestException);
      expect(compartidoModel.create).not.toHaveBeenCalled();
    });

    it('lanza 400 si se la quiere compartir a si mismo, sin consultar nada', async () => {
      await expect(service.compartir(ID_PUB, ID_DE, ID_DE)).rejects.toThrow(BadRequestException);
      expect(publicaciones.buscarPorId).not.toHaveBeenCalled();
      expect(compartidoModel.create).not.toHaveBeenCalled();
    });

    it('propaga el error si la publicacion no existe o esta dada de baja', async () => {
      publicaciones.buscarPorId.mockRejectedValue(new NotFoundException('Publicación no encontrada'));

      await expect(service.compartir(ID_PUB, ID_DE, ID_A)).rejects.toThrow(NotFoundException);
      expect(compartidoModel.create).not.toHaveBeenCalled();
    });

    it('lanza 404 si el id del destinatario no es valido, sin buscarlo', async () => {
      await expect(service.compartir(ID_PUB, ID_DE, 'abc')).rejects.toThrow(NotFoundException);
      expect(usuarios.buscarPorId).not.toHaveBeenCalled();
      expect(compartidoModel.create).not.toHaveBeenCalled();
    });

    it('lanza 404 si el destinatario no existe', async () => {
      usuarios.buscarPorId.mockResolvedValue(null);

      await expect(service.compartir(ID_PUB, ID_DE, ID_A)).rejects.toThrow(NotFoundException);
      expect(compartidoModel.create).not.toHaveBeenCalled();
    });

    it('lanza 404 si el destinatario esta deshabilitado', async () => {
      usuarios.buscarPorId.mockResolvedValue({ _id: ID_A, habilitado: false });

      await expect(service.compartir(ID_PUB, ID_DE, ID_A)).rejects.toThrow(NotFoundException);
      expect(compartidoModel.create).not.toHaveBeenCalled();
    });

    it('lanza 409 si ya se la habia compartido a ese usuario', async () => {
      compartidoModel.exists.mockResolvedValue({ _id: 'c0' });

      await expect(service.compartir(ID_PUB, ID_DE, ID_A)).rejects.toThrow(ConflictException);
      expect(compartidoModel.create).not.toHaveBeenCalled();
    });

    it('traduce a 409 el error de clave duplicada del indice unico', async () => {
      compartidoModel.create.mockRejectedValue({ code: 11000 });

      await expect(service.compartir(ID_PUB, ID_DE, ID_A)).rejects.toThrow(ConflictException);
    });

    it('no esconde otros errores de la base', async () => {
      compartidoModel.create.mockRejectedValue(new Error('se cayo la base'));

      await expect(service.compartir(ID_PUB, ID_DE, ID_A)).rejects.toThrow('se cayo la base');
    });

    it('crea el compartido con la publicacion, quien comparte y el destinatario', async () => {
      const res = await service.compartir(ID_PUB, ID_DE, ID_A);

      expect(compartidoModel.create).toHaveBeenCalledWith({
        publicacionId: objectIdPub,
        deUsuarioId: ID_DE,
        aUsuarioId: ID_A,
      });
      expect(res).toMatchObject({ deUsuarioId: ID_DE, aUsuarioId: ID_A });
    });
  });

  describe('listarCompartidas', () => {
    // Prepara lo que devolveria el aggregate: un solo documento { items, total } (resultado de $facet).
    function aggregateDevuelve(resultado: any[]) {
      compartidoModel.aggregate.mockReturnValue({
        exec: jest.fn<Fn>().mockResolvedValue(resultado),
      });
    }

    it('lanza 400 si falta el usuario', async () => {
      await expect(service.listarCompartidas('')).rejects.toThrow(BadRequestException);
      expect(compartidoModel.aggregate).not.toHaveBeenCalled();
    });

    it('arma el pipeline: solo lo dirigido al usuario, con la coleccion real de publicaciones, solo activas y paginado', async () => {
      aggregateDevuelve([{ items: [], total: [] }]);

      await service.listarCompartidas(ID_A, 4, 8);

      const pipeline = compartidoModel.aggregate.mock.calls[0][0] as any[];
      expect(pipeline[0]).toEqual({ $match: { aUsuarioId: ID_A } });
      expect(pipeline[1].$lookup.from).toBe('publicacions');
      expect(pipeline).toContainEqual({ $match: { 'publicacion.activo': true } });
      expect(pipeline).toContainEqual({ $sort: { createdAt: -1, _id: -1 } });
      const facet = pipeline.find((e) => e.$facet).$facet;
      expect(facet.items).toEqual([{ $skip: 8 }, { $limit: 4 }]);
    });

    it('devuelve items con quien compartio y el autor de la publicacion, mas el total', async () => {
      const fecha = new Date('2026-12-01T10:00:00Z');
      aggregateDevuelve([
        {
          items: [
            {
              _id: 'c1',
              deUsuarioId: ID_DE,
              aUsuarioId: ID_A,
              createdAt: fecha,
              publicacion: { _id: ID_PUB, titulo: 'Hola', usuarioId: 'autor1' },
            },
          ],
          total: [{ cantidad: 9 }],
        },
      ]);
      const quien = { id: ID_DE, nombreUsuario: 'mechita', nombre: 'M', apellido: 'E', imagenPerfil: null };
      const autor = { id: 'autor1', nombreUsuario: 'neo2000', nombre: 'N', apellido: 'O', imagenPerfil: null };
      usuarios.buscarAutores.mockResolvedValue(new Map<string, any>([[ID_DE, quien], ['autor1', autor]]));

      const res = await service.listarCompartidas(ID_A, 10, 0);

      expect(res.total).toBe(9);
      expect(res.limit).toBe(10);
      expect(res.offset).toBe(0);
      expect(res.items).toEqual([
        {
          _id: 'c1',
          compartidoPor: quien,
          compartidoAt: fecha,
          publicacion: { _id: ID_PUB, titulo: 'Hola', usuarioId: 'autor1', autor },
        },
      ]);
    });

    it('pide los autores en una sola consulta y sin ids repetidos', async () => {
      const base = { aUsuarioId: ID_A, createdAt: new Date() };
      aggregateDevuelve([
        {
          items: [
            { ...base, _id: 'c1', deUsuarioId: ID_DE, publicacion: { usuarioId: 'autor1' } },
            { ...base, _id: 'c2', deUsuarioId: ID_DE, publicacion: { usuarioId: 'autor1' } },
          ],
          total: [{ cantidad: 2 }],
        },
      ]);

      await service.listarCompartidas(ID_A);

      expect(usuarios.buscarAutores).toHaveBeenCalledTimes(1);
      expect(usuarios.buscarAutores).toHaveBeenCalledWith([ID_DE, 'autor1']);
    });

    it('si el compartido o su autor no se encuentran, queda en null', async () => {
      aggregateDevuelve([
        {
          items: [
            {
              _id: 'c1',
              deUsuarioId: ID_DE,
              aUsuarioId: ID_A,
              createdAt: new Date(),
              publicacion: { usuarioId: 'autor1' },
            },
          ],
          total: [{ cantidad: 1 }],
        },
      ]);

      const res = await service.listarCompartidas(ID_A);

      expect(res.items[0].compartidoPor).toBeNull();
      expect(res.items[0].publicacion.autor).toBeNull();
    });

    it('sin compartidos devuelve lista vacia y total 0 (con o sin resultado del facet)', async () => {
      aggregateDevuelve([{ items: [], total: [] }]);
      expect(await service.listarCompartidas(ID_A)).toEqual({ items: [], total: 0, limit: 10, offset: 0 });

      aggregateDevuelve([]);
      expect(await service.listarCompartidas(ID_A)).toEqual({ items: [], total: 0, limit: 10, offset: 0 });
    });
  });
});
