import { timestamp } from 'drizzle-orm/pg-core';

/** `deleted_at`: una fila con valor está borrada. Las consultas la excluyen con `notDeleted(tabla)`. */
export const softDelete = {
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
};
