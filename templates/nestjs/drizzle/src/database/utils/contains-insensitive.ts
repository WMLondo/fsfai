import { type SQL, sql } from 'drizzle-orm';
import type { PgColumn } from 'drizzle-orm/pg-core';

/** `column ILIKE '%q%'`, escapando `%`, `_` y `\` para que se busquen de forma literal. */
export function containsInsensitive(column: PgColumn, q: string): SQL {
  const escaped = q.replace(/[\\%_]/g, (char) => `\\${char}`);
  return sql`${column} ilike ${`%${escaped}%`}`;
}
