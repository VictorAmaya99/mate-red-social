/*
  Tests de guardar y quitarGuardado (Sprint 6). Mismo estilo que publicaciones.likes.spec.ts:
  el modelo de Mongoose se reemplaza por un objeto falso, asi que no se toca la base real.
*/
import { jest } from '@jest/globals';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service';

const ID_PUB = '507f1f77bcf86cd799439011';

type Fn = (...args: any[]) => any;

describe('PublicacionesService - guardados', () => {
  let service: PublicacionesService;
  let model: Record<string, any>;
  let pub: Record<string, any>;

  beforeEach(() => {
    // Publicacion falsa: ya la guardo el usuario "otro". save() es un espia para verificar si se guardo.
    pub = {
      _id: ID_PUB,
      activo: true,
      guardados: ['otro'],
      save: jest.fn<Fn>().mockResolvedValue(undefined),
    };
    model = { findOne: jest.fn<Fn>().mockResolvedValue(pub) };
    const usuarios = {
      buscarAutores: jest.fn<Fn>().mockResolvedValue(new Map()),
    };
    service = new PublicacionesService(model as any, usuarios as any);
  });

  describe('guardar', () => {
    it('lanza 400 si falta el userId', async () => {
      await expect(service.guardar(ID_PUB, '')).rejects.toThrow(
        BadRequestException,
      );
      expect(pub.save).not.toHaveBeenCalled();
    });

    it('lanza 400 si el id de la publicacion no es valido', async () => {
      await expect(service.guardar('abc', 'u1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('lanza 404 si la publicacion no existe o esta dada de baja', async () => {
      model.findOne.mockResolvedValue(null);

      await expect(service.guardar(ID_PUB, 'u1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('lanza 409 si el usuario ya la tenia guardada', async () => {
      await expect(service.guardar(ID_PUB, 'otro')).rejects.toThrow(
        ConflictException,
      );
      expect(pub.guardados).toHaveLength(1);
      expect(pub.save).not.toHaveBeenCalled();
    });

    it('agrega el id del usuario y guarda', async () => {
      await service.guardar(ID_PUB, 'u1');

      expect(pub.guardados).toEqual(['otro', 'u1']);
      expect(pub.save).toHaveBeenCalledTimes(1);
    });
  });

  describe('quitarGuardado', () => {
    it('lanza 400 si falta el userId', async () => {
      await expect(service.quitarGuardado(ID_PUB, '')).rejects.toThrow(
        BadRequestException,
      );
      expect(pub.save).not.toHaveBeenCalled();
    });

    it('lanza 404 si la publicacion no existe o esta dada de baja', async () => {
      model.findOne.mockResolvedValue(null);

      await expect(service.quitarGuardado(ID_PUB, 'otro')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('lanza 404 si el usuario no la tenia guardada', async () => {
      await expect(service.quitarGuardado(ID_PUB, 'u1')).rejects.toThrow(
        NotFoundException,
      );
      expect(pub.guardados).toHaveLength(1);
      expect(pub.save).not.toHaveBeenCalled();
    });

    it('quita solo el id del usuario y guarda', async () => {
      pub.guardados.push('u1');

      await service.quitarGuardado(ID_PUB, 'u1');

      expect(pub.guardados).toEqual(['otro']);
      expect(pub.save).toHaveBeenCalledTimes(1);
    });
  });
});
