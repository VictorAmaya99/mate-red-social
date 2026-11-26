/*
  Pruebas unitarias de UsuariosService para lo agregado en el Sprint 5: registrarIngreso y perfilPublico.
  No levantan Nest ni MongoDB: se instancia el service con "new" y los modelos de Mongoose se reemplazan por
  mocks (jest.fn). Es el mismo estilo que publicaciones.likes.spec.ts.
*/

import { jest } from '@jest/globals';
import { NotFoundException } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';

const ID_PERFIL = '507f1f77bcf86cd799439011'; // un ObjectId válido: el perfil que se mira
const ID_VISITANTE = '507f1f77bcf86cd799439022'; // otro ObjectId válido: quien lo mira

type Fn = (...args: any[]) => any;

describe('UsuariosService - ingresos y perfil público', () => {
  let service: UsuariosService;
  let usuarioModel: Record<string, any>;
  let ingresoModel: Record<string, any>;
  let visitaModel: Record<string, any>;
  let select: jest.Mock<Fn>;
  let exec: jest.Mock<Fn>;
  let usuario: Record<string, any>;

  beforeEach(() => {
    usuario = { _id: ID_PERFIL, nombreUsuario: 'ana', nombre: 'Ana', apellido: 'Paz' };

    // perfilPublico arma la cadena findById(...).select(...).lean().exec(). Se mockea cada eslabón y se
    // guardan select y exec para poder inspeccionarlos o cambiar lo que devuelve la base.
    exec = jest.fn<Fn>().mockResolvedValue(usuario);
    const lean = jest.fn<Fn>().mockReturnValue({ exec });
    select = jest.fn<Fn>().mockReturnValue({ lean });
    usuarioModel = { findById: jest.fn<Fn>().mockReturnValue({ select }) };

    ingresoModel = { create: jest.fn<Fn>().mockResolvedValue(undefined) };
    visitaModel = { create: jest.fn<Fn>().mockResolvedValue(undefined) };

    // Orden del constructor: usuarioModel, storage, ingresoModel, visitaModel (el storage no se usa acá).
    service = new UsuariosService(
      usuarioModel as any,
      {} as any,
      ingresoModel as any,
      visitaModel as any,
    );
  });

  describe('registrarIngreso', () => {
    it('guarda un ingreso con el id del usuario', async () => {
      await service.registrarIngreso('u1');

      expect(ingresoModel.create).toHaveBeenCalledTimes(1);
      expect(ingresoModel.create).toHaveBeenCalledWith({ usuarioId: 'u1' });
    });
  });

  describe('perfilPublico', () => {
    it('lanza 404 si el id no es un ObjectId válido, sin consultar ni guardar visita', async () => {
      await expect(service.perfilPublico('abc', ID_VISITANTE)).rejects.toThrow(
        NotFoundException,
      );
      expect(usuarioModel.findById).not.toHaveBeenCalled();
      expect(visitaModel.create).not.toHaveBeenCalled();
    });

    it('lanza 404 si el usuario no existe, y no guarda visita', async () => {
      exec.mockResolvedValue(null);

      await expect(
        service.perfilPublico(ID_PERFIL, ID_VISITANTE),
      ).rejects.toThrow(NotFoundException);
      expect(visitaModel.create).not.toHaveBeenCalled();
    });

    it('devuelve los datos y guarda la visita si quien mira es otra persona', async () => {
      const resultado = await service.perfilPublico(ID_PERFIL, ID_VISITANTE);

      expect(resultado).toBe(usuario);
      expect(visitaModel.create).toHaveBeenCalledTimes(1);
      expect(visitaModel.create).toHaveBeenCalledWith({
        perfilId: ID_PERFIL,
        visitanteId: ID_VISITANTE,
      });
    });

    it('devuelve los datos pero NO guarda visita si mira su propio perfil', async () => {
      const resultado = await service.perfilPublico(ID_PERFIL, ID_PERFIL);

      expect(resultado).toBe(usuario);
      expect(visitaModel.create).not.toHaveBeenCalled();
    });

    it('nunca pide password ni correo a la base', async () => {
      await service.perfilPublico(ID_PERFIL, ID_VISITANTE);

      const camposPedidos = select.mock.calls[0][0] as string;
      expect(camposPedidos).not.toContain('password');
      expect(camposPedidos).not.toContain('correo');
    });
  });
});
