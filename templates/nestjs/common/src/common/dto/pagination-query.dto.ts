import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
// Por archivo y no por el index: decorators/index → api-paginated-response → dto/index sería un ciclo.
import { Trim } from '../decorators/trim.decorator.js';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

/** Paginación offset (`page`, `limit`) con búsqueda libre `q`. Los listados la extienden con sus filtros. */
export class PaginationQueryDto {
  @ApiPropertyOptional({ type: 'integer', minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ type: 'integer', minimum: 1, maximum: 100, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @ApiPropertyOptional({ minLength: 1, maxLength: 100, description: 'Búsqueda sin distinguir mayúsculas.' })
  @IsOptional()
  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  q?: string;
}
