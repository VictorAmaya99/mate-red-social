import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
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

  //  método listar(), que solo llama a this.usuarios.listar(). No hace nada más.
  @Get()
  listar() {
    return this.usuarios.listar();
  }

  @Post()
  @UseInterceptors(FileInterceptor('imagenPerfil'))
  // recibe el body como RegisterDto y el archivo (FileInterceptor('imagenPerfil')) y llama a crearPorAdmin.
  crear(@Body() dto: RegisterDto, @UploadedFile() archivo?: ArchivoSubido) {
    return this.usuarios.crearPorAdmin(dto, archivo);
  }

  // DELETE /usuarios/:id. Antes pasan los guards. así que solo un administrador puede hacerlo.
  @Delete(':id')
  deshabilitar(@Param('id') id: string) {
    return this.usuarios.deshabilitar(id);
  }

  // POST /usuarios/:id/habilitar. Antes pasan los guards, así que solo un administrador puede hacerlo.
  @Post(':id/habilitar')
  @HttpCode(HttpStatus.OK)
  habilitar(@Param('id') id: string) {
    return this.usuarios.habilitar(id);
  }
}
