/*
  DTO de entrada de /auth/register. Define qué campos deben llegar y qué reglas cumplen. Si algo falla, el ValidationPipe responde 400 con el mensaje y el método del controller ni se ejecuta.

  Dónde se usan:
  - autenticacion.controller.ts los usa en @Body() de login y register.
  - autenticacion.service.ts los recibe como tipo en register(dto) y login(dto).
  - login.dto.ts importa de register.dto.ts.
*/

import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export const REGEX_PASSWORD = /^(?=.*[A-Z])(?=.*\d).{8,}$/; //mínimo 8 caracteres, al menos una mayúscula y un número. Los (?=...) son lookaheads: comprueban que exista algo sin consumirlo.
export const MENSAJE_PASSWORD =
  'La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número';

//limpiar + @Transform: hace trim a los textos antes de validar.
const limpiar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

// valida el formato antes de llegar al service
export class RegisterDto {
  @Transform(limpiar)
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  nombre: string;

  @Transform(limpiar)
  @IsString()
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  apellido: string;

  @Transform(limpiar)
  @IsEmail({}, { message: 'El correo no es válido' })
  correo: string;

  @Transform(limpiar)
  @IsString()
  @IsNotEmpty({ message: 'El nombre de usuario es obligatorio' })
  nombreUsuario: string;

  @Matches(REGEX_PASSWORD, { message: MENSAJE_PASSWORD })
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'Debés repetir la contraseña' })
  repetirPassword: string;

  @IsDateString({}, { message: 'La fecha de nacimiento no es válida' })
  fechaNacimiento: string;

  @Transform(limpiar)
  @IsString()
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @MaxLength(200, { message: 'La descripción admite hasta 200 caracteres' })
  descripcion: string;

  // perfil: @IsOptional + @IsIn(['usuario', 'administrador']). Es el rol de la consigna. Si no viene, el service usa 'usuario'.
  @IsOptional()
  @IsIn(['usuario', 'administrador'], {
    message: 'El perfil debe ser usuario o administrador',
  })
  perfil?: 'usuario' | 'administrador';
}
