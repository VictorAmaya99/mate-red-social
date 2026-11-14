import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class ListarPublicacionesDto {
  @IsOptional()
  @IsString({ message: 'usuarioId debe ser un texto' })
  usuarioId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit debe ser un entero' })
  @Min(1, { message: 'limit debe ser mayor que cero' })
  @Max(50, { message: 'limit admite hasta 50' })
  limit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'offset debe ser un entero' })
  @Min(0, { message: 'offset no puede ser negativo' })
  offset?: number;

  @IsOptional()
  @IsIn(['fecha', 'likes'], { message: 'orden debe ser fecha o likes' })
  orden?: 'fecha' | 'likes';
}
