import {
  Body,
  Controller,
  Get,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { RegisterDto } from '../autenticacion/dto/register.dto';
import { Roles } from '../autenticacion/roles.decorator';
import { RolesGuard } from '../autenticacion/roles.guard';
import type { ArchivoSubido } from '../storage/storage.service';
import { UsuariosService } from './usuarios.service';

@Controller('usuarios')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('administrador')
export class UsuariosController {
  constructor(private readonly usuarios: UsuariosService) {}

  @Get()
  listar() {
    return this.usuarios.listar();
  }

  @Post()
  @UseInterceptors(FileInterceptor('imagenPerfil'))
  crear(@Body() dto: RegisterDto, @UploadedFile() archivo?: ArchivoSubido) {
    return this.usuarios.crearPorAdmin(dto, archivo);
  }
}
