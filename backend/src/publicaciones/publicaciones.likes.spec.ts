import { jest } from '@jest/globals';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service';

const ID_PUB = '507f1f77bcf86cd799439011';

type Fn = (...args: any[]) => any;

describe('PublicacionesService - likes', () => {
  let service: PublicacionesService;
  let model: Record<string, any>;
  let pub: Record<string, any>;

  beforeEach(() => {
    pub = {
      _id: ID_PUB,
      activo: true,
      likes: [{ userId: 'otro', createdAt: new Date('2026-01-01') }],
      save: jest.fn<Fn>().mockResolvedValue(undefined),
    };
    model = { findOne: jest.fn<Fn>().mockResolvedValue(pub) };
    const usuarios = {
      buscarAutores: jest.fn<Fn>().mockResolvedValue(new Map()),
    };
    service = new PublicacionesService(model as any, usuarios as any);
  });

  describe('agregarLike', () => {
    it('lanza 400 si falta el userId', async () => {
      await expect(service.agregarLike(ID_PUB, '')).rejects.toThrow(
        BadRequestException,
      );
      expect(pub.save).not.toHaveBeenCalled();
    });

    it('lanza 400 si el id de la publicacion no es valido', async () => {
      await expect(service.agregarLike('abc', 'u1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('lanza 404 si la publicacion no existe o esta dada de baja', async () => {
      model.findOne.mockResolvedValue(null);

      await expect(service.agregarLike(ID_PUB, 'u1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('lanza 409 si el usuario ya habia dado like', async () => {
      await expect(service.agregarLike(ID_PUB, 'otro')).rejects.toThrow(
        ConflictException,
      );
      expect(pub.likes).toHaveLength(1);
      expect(pub.save).not.toHaveBeenCalled();
    });

    it('agrega el like con userId y fecha, y guarda', async () => {
      await service.agregarLike(ID_PUB, 'u1');

      expect(pub.likes).toHaveLength(2);
      expect(pub.likes[1].userId).toBe('u1');
      expect(pub.likes[1].createdAt).toBeInstanceOf(Date);
      expect(pub.save).toHaveBeenCalledTimes(1);
    });
  });

  describe('quitarLike', () => {
    it('lanza 400 si falta el userId', async () => {
      await expect(service.quitarLike(ID_PUB, '')).rejects.toThrow(
        BadRequestException,
      );
      expect(pub.save).not.toHaveBeenCalled();
    });

    it('lanza 404 si la publicacion no existe o esta dada de baja', async () => {
      model.findOne.mockResolvedValue(null);

      await expect(service.quitarLike(ID_PUB, 'otro')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('lanza 404 si el usuario no habia dado like', async () => {
      await expect(service.quitarLike(ID_PUB, 'u1')).rejects.toThrow(
        NotFoundException,
      );
      expect(pub.likes).toHaveLength(1);
      expect(pub.save).not.toHaveBeenCalled();
    });

    it('quita solo el like del usuario y guarda', async () => {
      pub.likes.push({ userId: 'u1', createdAt: new Date() });

      await service.quitarLike(ID_PUB, 'u1');

      expect(pub.likes).toHaveLength(1);
      expect(pub.likes[0].userId).toBe('otro');
      expect(pub.save).toHaveBeenCalledTimes(1);
    });
  });
});
