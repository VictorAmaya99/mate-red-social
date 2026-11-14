import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';

const limpiar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const limpiarOpcional = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') return value;
  const texto = value.trim();
  return texto === '' ? null : texto;
};

export class CrearPublicacionDto {
  @Transform(limpiar)
  @IsString({ message: 'El título debe ser un texto' })
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @MaxLength(100, { message: 'El título admite hasta 100 caracteres' })
  titulo: string;

  @Transform(limpiar)
  @IsString({ message: 'El mensaje debe ser un texto' })
  @IsNotEmpty({ message: 'El mensaje es obligatorio' })
  @MaxLength(1000, { message: 'El mensaje admite hasta 1000 caracteres' })
  mensaje: string;

  @IsOptional()
  @Transform(limpiarOpcional)
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true },
    { message: 'La imagen debe ser una URL http o https válida' },
  )
  imagen?: string | null;

  @Transform(limpiar)
  @IsString({ message: 'El usuarioId debe ser un texto' })
  @IsNotEmpty({ message: 'Falta el usuarioId' })
  usuarioId: string;
}
