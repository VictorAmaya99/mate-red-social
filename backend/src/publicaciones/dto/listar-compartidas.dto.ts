import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

// Query de GET /publicaciones/compartidas (Sprint 6): solo paginacion, con las mismas reglas que el listado
// de publicaciones (limit de 1 a 50, offset desde 0). Los dos son opcionales; el controller pone 10 y 0 por defecto.
export class ListarCompartidasDto {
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
}
