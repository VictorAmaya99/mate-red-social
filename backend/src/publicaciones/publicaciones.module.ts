/*
  Es el módulo que organiza todo lo de publicaciones y comentarios. Le dice a Nest qué schemas, controllers y services pertenecen juntos y qué necesitan de otros módulos. Sin esto, Nest no sabría que existen ni cómo inyectarlos.

  Dónde se usa: lo importa app.module.ts.

 */

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Usuario, UsuarioSchema } from '../usuarios/usuario.schema';
import { Ingreso, IngresoSchema } from '../usuarios/ingreso.schema'; // colección de ingresos (logins)
import { UsuariosModule } from '../usuarios/usuarios.module';
import { Visita, VisitaSchema } from '../usuarios/visita.schema'; // colección de visitas a perfiles
import { Comentario, ComentarioSchema } from './comentario.schema';
import { Compartido, CompartidoSchema } from './compartido.schema'; // Sprint 6: colección de compartidos
import { CompartidosService } from './compartidos.service'; // Sprint 6: lógica de compartir
import { ComentariosController } from './comentarios.controller';
import { ComentariosService } from './comentarios.service';
import { EstadisticasController } from './estadisticas.controller';
import { EstadisticasService } from './estadisticas.service';
import { Publicacion, PublicacionSchema } from './publicacion.schema';
import { PublicacionesController } from './publicaciones.controller';
import { PublicacionesService } from './publicaciones.service';

@Module({
  imports: [
    MongooseModule.forFeature([  //: registra los schemas de este módulo (Publicacion y Comentario). Es lo que permite usar @InjectModel(Comentario.name) en el service.
      { name: Publicacion.name, schema: PublicacionSchema },
      { name: Comentario.name, schema: ComentarioSchema },
      // Sprint 6: un documento por cada vez que un usuario le comparte una publicación a otro.
      { name: Compartido.name, schema: CompartidoSchema },
      { name: Usuario.name, schema: UsuarioSchema },

      // EstadisticasService de este módulo lee las dos colecciones para los gráficos nuevos, por eso también se registran acá y no solo en UsuariosModule.
      { name: Ingreso.name, schema: IngresoSchema }, // nuevo: un documento por login exitoso
      { name: Visita.name, schema: VisitaSchema }, // nuevo: un documento por visita a un perfil ajeno
    ]),
    UsuariosModule, //trae los providers que ese módulo exporta, en particular
  ],
  controllers: [
    PublicacionesController,
    ComentariosController,
    EstadisticasController,
  ],
  providers: [
    PublicacionesService,
    ComentariosService,
    EstadisticasService,
    CompartidosService, // Sprint 6
  ],
  exports: [PublicacionesService, ComentariosService],
})
export class PublicacionesModule {}

