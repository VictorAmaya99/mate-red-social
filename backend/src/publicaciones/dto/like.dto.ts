import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

export class LikeDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'El userId debe ser un texto' })
  @IsNotEmpty({ message: 'Falta el userId' })
  userId: string;
}
