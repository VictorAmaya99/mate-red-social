import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

export class EliminarPublicacionDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'El usuarioId debe ser un texto' })
  @IsNotEmpty({ message: 'Falta el usuarioId' })
  usuarioId: string;
}
