import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { ArchivoSubido } from '../storage/storage.service';
import { AutenticacionService } from './autenticacion.service';
import { RegisterDto } from './dto/register.dto';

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
}
