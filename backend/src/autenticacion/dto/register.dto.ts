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

export const REGEX_PASSWORD = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
export const MENSAJE_PASSWORD =
  'La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número';

const limpiar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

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

  @IsOptional()
  @IsIn(['usuario', 'administrador'], {
    message: 'El perfil debe ser usuario o administrador',
  })
  perfil?: 'usuario' | 'administrador';
}
