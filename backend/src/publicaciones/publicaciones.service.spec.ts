import { jest } from '@jest/globals';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service';

const ID_PUB = '507f1f77bcf86cd799439011';
const ID_CREADOR = '507f1f77bcf86cd799439012';
const ID_OTRO = '507f1f77bcf86cd799439013';
const ID_ADMIN = '507f1f77bcf86cd799439014';

type Fn = (...args: any[]) => any;

describe('PublicacionesService', () => {
  let service: PublicacionesService;
  let model: Record<string, any>;
  let usuarios: Record<string, any>;
  let consulta: Record<string, any>;

  beforeEach(() => {
    // Cadena find().sort().skip().limit().exec()
    consulta = {
      sort: jest.fn<Fn>().mockReturnThis(),
      skip: jest.fn<Fn>().mockReturnThis(),
      limit: jest.fn<Fn>().mockReturnThis(),
      exec: jest.fn<Fn>().mockResolvedValue([{ titulo: 'a' }]),
    };
    model = {
      create: jest.fn<Fn>(),
      find: jest.fn<Fn>().mockReturnValue(consulta),
      aggregate: jest.fn<Fn>().mockReturnValue({
        exec: jest.fn<Fn>().mockResolvedValue([{ titulo: 'b' }]),
      }),
      countDocuments: jest.fn<Fn>().mockReturnValue({
        exec: jest.fn<Fn>().mockResolvedValue(25),
      }),
      findOne: jest.fn<Fn>(),
    };
    usuarios = {
      buscarPorId: jest.fn<Fn>(),
      buscarPorIdentificador: jest.fn<Fn>(),
      buscarAutores: jest.fn<Fn>().mockResolvedValue(new Map()),
    };
    service = new PublicacionesService(model as any, usuarios as any);
  });

  describe('crear', () => {
    const dtoValido = { titulo: ' Hola ', mensaje: ' Mundo ', usuarioId: 'u1' };

    it('rechaza un titulo vacio', async () => {
      await expect(
        service.crear({ ...dtoValido, titulo: '   ' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rechaza un mensaje vacio', async () => {
      await expect(
        service.crear({ ...dtoValido, mensaje: '' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rechaza si falta el usuarioId', async () => {
      await expect(
        service.crear({ ...dtoValido, usuarioId: '' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('guarda la publicacion con textos recortados, activa y sin likes', async () => {
      model.create.mockResolvedValue({ _id: ID_PUB });

      await service.crear(dtoValido);

      expect(model.create).toHaveBeenCalledWith({
        titulo: 'Hola',
        mensaje: 'Mundo',
        imagen: null,
        usuarioId: 'u1',
        activo: true,
        likes: [],
      });
    });

    it('guarda la imagen cuando viene informada', async () => {
      model.create.mockResolvedValue({});

      await service.crear({ ...dtoValido, imagen: 'http://img/x.png' });

      expect(model.create).toHaveBeenCalledWith(
        expect.objectContaining({ imagen: 'http://img/x.png' }),
      );
    });
  });

  describe('listar', () => {
    it('ordena por fecha descendente por defecto, con limit 10 y offset 0', async () => {
      const res = await service.listar({});

      expect(model.find).toHaveBeenCalledWith({ activo: true });
      expect(consulta.sort).toHaveBeenCalledWith({ createdAt: -1 });
      expect(consulta.skip).toHaveBeenCalledWith(0);
      expect(consulta.limit).toHaveBeenCalledWith(10);
      expect(model.aggregate).not.toHaveBeenCalled();
      expect(res).toEqual({
        items: [{ titulo: 'a', autor: null }],
        total: 25,
        limit: 10,
        offset: 0,
      });
    });

    it('aplica limit y offset recibidos', async () => {
      const res = await service.listar({ limit: 5, offset: 10 });

      expect(consulta.skip).toHaveBeenCalledWith(10);
      expect(consulta.limit).toHaveBeenCalledWith(5);
      expect(res.limit).toBe(5);
      expect(res.offset).toBe(10);
    });

    it('filtra por usuarioId cuando se informa', async () => {
      await service.listar({ usuarioId: 'u1' });

      expect(model.find).toHaveBeenCalledWith({ activo: true, usuarioId: 'u1' });
      expect(model.countDocuments).toHaveBeenCalledWith({
        activo: true,
        usuarioId: 'u1',
      });
    });

    it('ordena por cantidad de likes usando aggregate', async () => {
      const res = await service.listar({ orden: 'likes', limit: 3, offset: 6 });

      expect(model.find).not.toHaveBeenCalled();
      const pipeline = model.aggregate.mock.calls[0][0] as any[];
      expect(pipeline[0]).toEqual({ $match: { activo: true } });
      expect(pipeline).toContainEqual({
        $sort: { cantidadLikes: -1, createdAt: -1 },
      });
      expect(pipeline).toContainEqual({ $skip: 6 });
      expect(pipeline).toContainEqual({ $limit: 3 });
      expect(res.items).toEqual([{ titulo: 'b', autor: null }]);
      expect(res.total).toBe(25);
    });
  });

  describe('buscarPorId', () => {
    it('lanza 400 si el id no es valido', async () => {
      await expect(service.buscarPorId('abc')).rejects.toThrow(
        BadRequestException,
      );
      expect(model.findOne).not.toHaveBeenCalled();
    });

    it('lanza 404 si no existe o esta dada de baja', async () => {
      model.findOne.mockResolvedValue(null);

      await expect(service.buscarPorId(ID_PUB)).rejects.toThrow(
        NotFoundException,
      );
      expect(model.findOne).toHaveBeenCalledWith({ _id: ID_PUB, activo: true });
    });

    it('devuelve la publicacion activa', async () => {
      const pub = { _id: ID_PUB, titulo: 'x' };
      model.findOne.mockResolvedValue(pub);

      await expect(service.buscarPorId(ID_PUB)).resolves.toBe(pub);
    });
  });

  describe('eliminar', () => {
    let pub: Record<string, any>;

    beforeEach(() => {
      pub = {
        _id: ID_PUB,
        usuarioId: ID_CREADOR,
        activo: true,
        eliminadoAt: null,
        save: jest.fn<Fn>().mockResolvedValue(undefined),
      };
      model.findOne.mockResolvedValue(pub);
    });

    it('lanza 400 si falta el usuarioId', async () => {
      await expect(service.eliminar(ID_PUB, '')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('lanza 404 si el usuario solicitante no existe', async () => {
      usuarios.buscarPorId.mockResolvedValue(null);

      await expect(service.eliminar(ID_PUB, ID_CREADOR)).rejects.toThrow(
        NotFoundException,
      );
      expect(pub.save).not.toHaveBeenCalled();
    });

    it('lanza 403 si no es el creador ni administrador', async () => {
      usuarios.buscarPorId.mockResolvedValue({
        _id: ID_OTRO,
        perfil: 'usuario',
      });

      await expect(service.eliminar(ID_PUB, ID_OTRO)).rejects.toThrow(
        ForbiddenException,
      );
      expect(pub.activo).toBe(true);
      expect(pub.save).not.toHaveBeenCalled();
    });

    it('permite al creador hacer la baja logica', async () => {
      usuarios.buscarPorId.mockResolvedValue({
        _id: ID_CREADOR,
        perfil: 'usuario',
      });

      await service.eliminar(ID_PUB, ID_CREADOR);

      expect(pub.activo).toBe(false);
      expect(pub.eliminadoAt).toBeInstanceOf(Date);
      expect(pub.save).toHaveBeenCalledTimes(1);
    });

    it('permite a un administrador hacer la baja logica', async () => {
      usuarios.buscarPorId.mockResolvedValue({
        _id: ID_ADMIN,
        perfil: 'administrador',
      });

      await service.eliminar(ID_PUB, ID_ADMIN);

      expect(pub.activo).toBe(false);
      expect(pub.eliminadoAt).toBeInstanceOf(Date);
      expect(pub.save).toHaveBeenCalledTimes(1);
    });

    it('resuelve al solicitante por identificador cuando no es un ObjectId', async () => {
      usuarios.buscarPorIdentificador.mockResolvedValue({
        _id: ID_CREADOR,
        perfil: 'usuario',
      });

      await service.eliminar(ID_PUB, 'mariameche@gmail.com');

      expect(usuarios.buscarPorIdentificador).toHaveBeenCalledWith(
        'mariameche@gmail.com',
      );
      expect(usuarios.buscarPorId).not.toHaveBeenCalled();
      expect(pub.activo).toBe(false);
    });
  });
});
