/*
  módulo que organiza la autenticación. Configura cómo se firman los JWT (secreto y vencimiento) y registra el controller, el service y la estrategia que valida tokens.

  Dónde se usa: lo importa app.module.ts.
*/

import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { StorageModule } from '../storage/storage.module';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { AutenticacionController } from './autenticacion.controller';
import { AutenticacionService } from './autenticacion.service';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    UsuariosModule, //trae UsuariosService, para buscar al usuario en login, register y autorizar.
    StorageModule,
    PassportModule, //habilita Passport, necesario para que AuthGuard('jwt') y JwtStrategy funcionen.
    JwtModule.registerAsync({ //configura el módulo JWT.
      /*
      inject: [ConfigService] + useFactory: Nest crea primero el ConfigService y se lo pasa a la función, que devuelve la configuración. Es "async" porque necesita esperar a que el .env esté cargado.
      */
      inject: [ConfigService], 
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'), //la clave con la que se firma y verifica el token. Sale del .env. getOrThrow hace que la app falle al arrancar si falta, en vez de firmar con un secreto vacío.
        signOptions: { expiresIn: '15m' }, //todo token firmado vence a los 15 minutos.
      }),
    }),
  ],
  controllers: [AutenticacionController], // [AutenticacionController]: expone /auth/register, login, autorizar y refrescar.
  providers: [AutenticacionService, JwtStrategy], //el service con la lógica y la estrategia que verifica el token. JwtStrategy no se importa en ningún otro lado: al estar acá, Nest la registra y AuthGuard('jwt') la encuentra por nombre.
  exports: [JwtModule], // deja que otros módulos que importen este puedan usar JwtModule.
})
export class AutenticacionModule {}
