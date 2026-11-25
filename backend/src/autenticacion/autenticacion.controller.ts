/*
  Es el controller de autenticación. Recibe las peticiones de /auth/... y se las pasa a AutenticacionService. No valida credenciales ni firma tokens por su cuenta.

  Dónde se usa:
  - Lo registra autenticacion.module.ts en controllers.
  - Llama a autenticacion.service.ts y usa login.dto.ts y register.dto.ts.
  - El front lo consume desde auth-api.ts.
*/

import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import type { ArchivoSubido } from '../storage/storage.service';
import { AutenticacionService } from './autenticacion.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

interface RequestAutenticado extends Request {
  user: {
    id: string;
    correo: string;
    nombreUsuario: string;
    perfil: 'usuario' | 'administrador';
  };
}

@Controller('auth') //prefijo de ruta. Todas las rutas empiezan con /auth.
export class AutenticacionController {
  constructor(private readonly autenticacion: AutenticacionService) {}

  //@Post('register') → register: crea la cuenta. Es pública (sin guard). Recibe el body validado por RegisterDto.
  @Post('register') 
  @UseInterceptors(FileInterceptor('imagenPerfil'))
  register(
    @Body() dto: RegisterDto,
    @UploadedFile() archivo?: ArchivoSubido,
  ) {
    return this.autenticacion.register(dto, archivo);
  }

  //@Post('login') → login: valida credenciales y devuelve { access_token, usuario }. También es pública, porque todavía no hay token.
  @Post('login')
  @HttpCode(HttpStatus.OK) 
  login(@Body() dto: LoginDto) {
    return this.autenticacion.login(dto);
  }

  // @Post('autorizar') → autorizar: lleva AuthGuard('jwt'). Si el token falta, es falso o está vencido, el guard responde 401 sin entrar al método. Si es válido, JwtStrategy deja el usuario en req.user y se llama a autorizar(req.user.id), que devuelve los datos del usuario sin password.
  @Post('autorizar')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('jwt'))
  autorizar(@Req() req: RequestAutenticado) {
    return this.autenticacion.autorizar(req.user.id);
  }

  // @Post('refrescar') → refrescar: igual, con guard. Pasa req.user completo al service, que firma un token nuevo con la misma payload y 15 minutos de vida.
  @Post('refrescar')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('jwt'))
  refrescar(@Req() req: RequestAutenticado) {
    return this.autenticacion.refrescar(req.user);
  }
}

/*
  @HttpCode(HttpStatus.OK): por defecto un @Post responde 201. Con esto, login, autorizar y refrescar responden 200, que tiene más sentido porque no crean nada. register queda en 201.

  @Req() req: RequestAutenticado: el objeto de la petición, tipado para que TypeScript sepa que req.user tiene id, correo, nombreUsuario y perfil.
*/
