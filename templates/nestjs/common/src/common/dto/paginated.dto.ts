import { ApiProperty } from '@nestjs/swagger';

/** Página de un listado offset. `items` se tipa por endpoint con `@ApiPaginatedResponse(ItemDto)`. */
export class PaginatedDto<T> {
  items: T[];

  @ApiProperty({ type: 'integer', description: 'Total de registros con el mismo filtro.' })
  total: number;

  @ApiProperty({ type: 'integer', minimum: 1 })
  page: number;

  @ApiProperty({ type: 'integer', minimum: 1, maximum: 100 })
  limit: number;
}
