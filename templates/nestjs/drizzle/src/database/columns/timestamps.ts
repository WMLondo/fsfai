import { timestamp } from 'drizzle-orm/pg-core';

/** `created_at` y `updated_at` (`timestamptz NOT NULL DEFAULT now()`). `updated_at` se renueva en cada update. */
export const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};
