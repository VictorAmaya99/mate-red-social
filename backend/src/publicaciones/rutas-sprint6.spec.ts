/*
  Pruebas de las rutas del Sprint 6 contra el router real de Nest (con supertest), sin base de datos ni token real.
  Para que pase AuthGuard('jwt') se registra una estrategia 'jwt' falsa que siempre autentica al mismo usuario;
  los services son mocks. Se usa el mismo ValidationPipe que main.ts.
  Que se comprueba que los tests con "new" no pueden ver: el ORDEN de las rutas (compartidas vs :id), los status
  (201 / 200 / 400), la validacion de los DTOs y que el usuario que actua sale del token y no del body.
*/
import { jest } from '@jest/globals';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import passport from 'passport';
import request from 'supertest';
import { PerfilesController } from '../usuarios/perfiles.controller';
import { UsuariosService } from '../usuarios/usuarios.service';
import { CompartidosService } from './compartidos.service';
import { PublicacionesController } from './publicaciones.controller';
import { PublicacionesService } from './publicaciones.service';

const ID_USER = '507f1f77bcf86cd799439012'; // el usuario "logueado" de estas pruebas
const ID_OTRO = '507f1f77bcf86cd799439013';
const ID_PUB = '507f1f77bcf86cd799439011';

type Fn = (...args: any[]) => any;

describe('Rutas del Sprint 6 (HTTP)', () => {
  let app: INestApplication;
  const publicaciones = {
    listar: jest.fn<Fn>(),
    obtenerConAutor: jest.fn<Fn>(),
    guardar: jest.fn<Fn>(),
    quitarGuardado: jest.fn<Fn>(),
  };
  const compartidos = {
    compartir: jest.fn<Fn>(),
    listarCompartidas: jest.fn<Fn>(),
  };
  const usuarios = {
    listarParaCompartir: jest.fn<Fn>(),
    perfilPublico: jest.fn<Fn>(),
  };

  beforeAll(async () => {
    // Estrategia 'jwt' falsa: success(usuario) equivale a "el token era valido" y deja el usuario en req.user.
    passport.use('jwt', {
      authenticate(this: any) {
        this.success({ id: ID_USER, correo: 'ana@mail.com', nombreUsuario: 'ana', perfil: 'usuario' });
      },
    } as any);

    const modulo = await Test.createTestingModule({
      controllers: [PublicacionesController, PerfilesController],
      providers: [
        { provide: PublicacionesService, useValue: publicaciones },
        { provide: CompartidosService, useValue: compartidos },
        { provide: UsuariosService, useValue: usuarios },
      ],
    }).compile();

    app = modulo.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    publicaciones.listar.mockResolvedValue({ items: [], total: 0, limit: 10, offset: 0 });
    publicaciones.obtenerConAutor.mockResolvedValue({ _id: ID_PUB });
    publicaciones.guardar.mockResolvedValue({ _id: ID_PUB });
    publicaciones.quitarGuardado.mockResolvedValue({ _id: ID_PUB });
    compartidos.compartir.mockResolvedValue({ _id: 'c1' });
    compartidos.listarCompartidas.mockResolvedValue({ items: [], total: 0, limit: 10, offset: 0 });
    usuarios.listarParaCompartir.mockResolvedValue([]);
    usuarios.perfilPublico.mockResolvedValue({ _id: ID_OTRO });
  });

  describe('GET /publicaciones/compartidas', () => {
    it('llega a las compartidas y NO es capturada por :id', async () => {
      const res = await request(app.getHttpServer()).get('/publicaciones/compartidas');

      expect(res.status).toBe(200);
      expect(compartidos.listarCompartidas).toHaveBeenCalledWith(ID_USER, 10, 0);
      expect(publicaciones.obtenerConAutor).not.toHaveBeenCalled();
    });

    it('acepta limit y offset', async () => {
      await request(app.getHttpServer()).get('/publicaciones/compartidas?limit=5&offset=10');

      expect(compartidos.listarCompartidas).toHaveBeenCalledWith(ID_USER, 5, 10);
    });

    it('responde 400 si limit no es valido', async () => {
      const res = await request(app.getHttpServer()).get('/publicaciones/compartidas?limit=0');

      expect(res.status).toBe(400);
      expect(compartidos.listarCompartidas).not.toHaveBeenCalled();
    });

    it('GET /publicaciones/:id sigue llegando al detalle', async () => {
      const res = await request(app.getHttpServer()).get('/publicaciones/' + ID_PUB);

      expect(res.status).toBe(200);
      expect(publicaciones.obtenerConAutor).toHaveBeenCalledWith(ID_PUB);
      expect(compartidos.listarCompartidas).not.toHaveBeenCalled();
    });
  });

  describe('POST /publicaciones/:id/compartir', () => {
    it('responde 201 y comparte desde el usuario del token hacia el destinatario del body', async () => {
      const res = await request(app.getHttpServer())
        .post('/publicaciones/' + ID_PUB + '/compartir')
        .send({ destinatarioId: ID_OTRO });

      expect(res.status).toBe(201);
      expect(compartidos.compartir).toHaveBeenCalledWith(ID_PUB, ID_USER, ID_OTRO);
    });

    it('responde 400 si falta destinatarioId, sin llamar al service', async () => {
      const res = await request(app.getHttpServer())
        .post('/publicaciones/' + ID_PUB + '/compartir')
        .send({});

      expect(res.status).toBe(400);
      expect(compartidos.compartir).not.toHaveBeenCalled();
    });

    it('ignora un deUsuarioId mandado en el body: quien comparte sale siempre del token', async () => {
      await request(app.getHttpServer())
        .post('/publicaciones/' + ID_PUB + '/compartir')
        .send({ destinatarioId: ID_OTRO, deUsuarioId: 'alguien-mas' });

      expect(compartidos.compartir).toHaveBeenCalledWith(ID_PUB, ID_USER, ID_OTRO);
    });
  });

  describe('guardar y quitar guardado', () => {
    it('POST guardar responde 201 con el usuario del token', async () => {
      const res = await request(app.getHttpServer()).post('/publicaciones/' + ID_PUB + '/guardar');

      expect(res.status).toBe(201);
      expect(publicaciones.guardar).toHaveBeenCalledWith(ID_PUB, ID_USER);
    });

    it('POST quitar-guardado responde 200 (no crea nada) con el usuario del token', async () => {
      const res = await request(app.getHttpServer()).post('/publicaciones/' + ID_PUB + '/quitar-guardado');

      expect(res.status).toBe(200);
      expect(publicaciones.quitarGuardado).toHaveBeenCalledWith(ID_PUB, ID_USER);
    });
  });

  describe('GET /publicaciones con guardadas y orden', () => {
    it('guardadas=true filtra por el usuario del token', async () => {
      await request(app.getHttpServer()).get('/publicaciones?guardadas=true');

      expect(publicaciones.listar.mock.calls[0][0].guardadasPor).toBe(ID_USER);
    });

    it('guardadas=false o sin el parametro no filtra', async () => {
      await request(app.getHttpServer()).get('/publicaciones?guardadas=false');
      await request(app.getHttpServer()).get('/publicaciones');

      expect(publicaciones.listar.mock.calls[0][0].guardadasPor).toBeUndefined();
      expect(publicaciones.listar.mock.calls[1][0].guardadasPor).toBeUndefined();
    });

    it('guardadas con un valor raro responde 400', async () => {
      const res = await request(app.getHttpServer()).get('/publicaciones?guardadas=abc');

      expect(res.status).toBe(400);
      expect(publicaciones.listar).not.toHaveBeenCalled();
    });

    it('acepta orden=guardados y rechaza un orden desconocido con 400', async () => {
      const ok = await request(app.getHttpServer()).get('/publicaciones?orden=guardados');
      const mal = await request(app.getHttpServer()).get('/publicaciones?orden=xx');

      expect(ok.status).toBe(200);
      expect(publicaciones.listar.mock.calls[0][0].orden).toBe('guardados');
      expect(mal.status).toBe(400);
    });

    // Sprint 6: el orden "compartidos" tambien pasa la validacion y llega al service sin cambios.
    it('acepta orden=compartidos y un orden desconocido sigue dando 400', async () => {
      const ok = await request(app.getHttpServer()).get('/publicaciones?orden=compartidos');
      const mal = await request(app.getHttpServer()).get('/publicaciones?orden=xx');

      expect(ok.status).toBe(200);
      expect(publicaciones.listar.mock.calls[0][0].orden).toBe('compartidos');
      expect(mal.status).toBe(400);
      // El 400 corta antes de llegar al service: solo se llamo una vez (la del orden valido).
      expect(publicaciones.listar).toHaveBeenCalledTimes(1);
    });
  });

  describe('perfiles', () => {
    it('GET /perfiles lista los usuarios para compartir, excluyendo al del token', async () => {
      const res = await request(app.getHttpServer()).get('/perfiles');

      expect(res.status).toBe(200);
      expect(usuarios.listarParaCompartir).toHaveBeenCalledWith(ID_USER);
      expect(usuarios.perfilPublico).not.toHaveBeenCalled();
    });

    it('GET /perfiles/:id sigue llegando al perfil publico', async () => {
      const res = await request(app.getHttpServer()).get('/perfiles/' + ID_OTRO);

      expect(res.status).toBe(200);
      expect(usuarios.perfilPublico).toHaveBeenCalledWith(ID_OTRO, ID_USER);
      expect(usuarios.listarParaCompartir).not.toHaveBeenCalled();
    });
  });
});
