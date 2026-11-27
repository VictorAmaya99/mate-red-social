/*
  Es la estrategia de Passport que valida el JWT en cada petición protegida. El guard AuthGuard('jwt') la llama: ella extrae el token, verifica firma y vencimiento, y arma el req.user.

  Dónde se usa:
  - Lo registra autenticacion.module.ts en providers.
  - Ningún archivo lo importa: AuthGuard('jwt') lo encuentra por el nombre 'jwt'.
  - Alimenta a comentarios.controller.ts, publicaciones.controller.ts y autenticacion.controller.ts (autorizar y refrescar).
*/

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

//interface JwtPayload: tipa lo que viene dentro del token (sub, correo, nombreUsuario, perfil).
interface JwtPayload {
  sub: string;
  correo: string;
  nombreUsuario: string;
  perfil: 'usuario' | 'administrador';
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) { // extends PassportStrategy(Strategy): conecta la estrategia Strategy de passport-jwt con Nest. Como no se le pasa nombre, queda registrada como 'jwt', que es el nombre que usa AuthGuard('jwt').
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(): saca el token del header Authorization: Bearer <token>.
      ignoreExpiration: false, // ignoreExpiration: false: si el token está vencido, lo rechaza. Es lo que hace cumplir los 15 minutos.
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'), //secretOrKey: config.getOrThrow('JWT_SECRET'): la clave para verificar la firma. Tiene que ser la misma que usa JwtModule para firmar. Si la firma no coincide (token falso o alterado), rechaza.
    });
  }

  // validate(payload): se ejecuta solo si el token ya pasó la verificación de firma y vencimiento. Lo que devuelve queda en req.user. Acá se transforma sub en id, por eso en los controllers se usa req.user.id.
  validate(payload: JwtPayload) {
    return {
      id: payload.sub,
      correo: payload.correo,
      nombreUsuario: payload.nombreUsuario,
      perfil: payload.perfil,
    };
  }
}

/*
  JWT (JSON Web Token) es un texto firmado que el servidor entrega al hacer login y que el cliente manda en cada petición para demostrar quién es, sin que el servidor tenga que guardar sesiones.

  Flujo completo:
    - Llega la petición con el Bearer.
    - La estrategia extrae el token y verifica firma y expiración.
    - Si falla, responde 401 automáticamente y no llega al controller.
    - Si pasa, corre validate() y el resultado va a req.user.
*/
