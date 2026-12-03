import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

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
  // Sprint 6: se suma el orden "guardados" (mas guardadas primero).
  @IsIn(['fecha', 'likes', 'guardados', 'compartidos'], {
    message: 'orden debe ser fecha, likes, guardados o compartidos',
  })
  // Sprint 6: se suma el orden "compartidos" (mas veces compartidas primero).
  orden?: 'fecha' | 'likes' | 'guardados' | 'compartidos';

  // Sprint 6: guardadas=true devuelve solo las publicaciones que guardó el usuario del token.
  // Por query string llega el TEXTO 'true' o 'false'; @Transform lo convierte a booleano de verdad
  // (@Type(() => Boolean) no sirve: convertiria 'false' en true). Si llega otra cosa, se deja tal cual
  // y @IsBoolean responde 400.
  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean({ message: 'guardadas debe ser true o false' })
  guardadas?: boolean;
}
