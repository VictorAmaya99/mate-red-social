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

@Controller('auth')
export class AutenticacionController {
  constructor(private readonly autenticacion: AutenticacionService) {}

  @Post('register')
  @UseInterceptors(FileInterceptor('imagenPerfil'))
  register(
    @Body() dto: RegisterDto,
    @UploadedFile() archivo?: ArchivoSubido,
  ) {
    return this.autenticacion.register(dto, archivo);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.autenticacion.login(dto);
  }

  @Post('autorizar')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('jwt'))
  autorizar(@Req() req: RequestAutenticado) {
    return this.autenticacion.autorizar(req.user.id);
  }

  @Post('refrescar')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('jwt'))
  refrescar(@Req() req: RequestAutenticado) {
    return this.autenticacion.refrescar(req.user);
  }
}
