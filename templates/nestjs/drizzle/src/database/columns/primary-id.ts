import { uuid } from 'drizzle-orm/pg-core';
import { v7 } from 'uuid';

/** `id uuid PRIMARY KEY`, con un UUID v7 (ordenado por tiempo) generado por la app. */
export function primaryId() {
  return uuid('id')
    .primaryKey()
    .$defaultFn(() => v7());
}
