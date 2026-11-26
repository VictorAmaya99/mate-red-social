import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StorageModule } from '../storage/storage.module';
import { Ingreso, IngresoSchema } from './ingreso.schema'; // schema de la colección de ingresos (logins)
import { Usuario, UsuarioSchema } from './usuario.schema';
import { Visita, VisitaSchema } from './visita.schema'; // schema de la colección de visitas a perfiles
import { PerfilesController } from './perfiles.controller'; // controller de GET /perfiles/:id (perfil de otro usuario)
import { UsuariosController } from './usuarios.controller';
import { UsuariosService } from './usuarios.service';

@Module({
  imports: [
    // forFeature registra los modelos de este módulo. Sin registrar Ingreso y Visita acá, Nest no podría
    // inyectarlos con @InjectModel en UsuariosService.
    MongooseModule.forFeature([
      { name: Usuario.name, schema: UsuarioSchema },
      { name: Ingreso.name, schema: IngresoSchema }, // nuevo: un documento por login exitoso
      { name: Visita.name, schema: VisitaSchema }, // nuevo: un documento por visita a un perfil ajeno
    ]),
    StorageModule,
  ],
  // PerfilesController va aparte de UsuariosController porque ese es solo para administradores y el perfil
  // de otro usuario lo puede ver cualquier usuario logueado.
  controllers: [UsuariosController, PerfilesController],
  providers: [UsuariosService],
  exports: [UsuariosService],
})
export class UsuariosModule {}
