import { applyDecorators, type Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';
import { PaginatedDto } from '../dto/index.js';

/** 200 con el schema de `PaginatedDto<itemDto>`: `items` es un arreglo de `itemDto`. */
export function ApiPaginatedResponse(itemDto: Type<unknown>): MethodDecorator {
  return applyDecorators(
    ApiExtraModels(PaginatedDto, itemDto),
    ApiOkResponse({
      schema: {
        title: `Paginated${itemDto.name.replace(/Dto$/, '')}`,
        allOf: [
          { $ref: getSchemaPath(PaginatedDto) },
          {
            type: 'object',
            required: ['items', 'total', 'page', 'limit'],
            properties: { items: { type: 'array', items: { $ref: getSchemaPath(itemDto) } } },
          },
        ],
      },
    }),
  );
}
