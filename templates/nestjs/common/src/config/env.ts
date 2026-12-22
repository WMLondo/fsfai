import './load-env.js';
import { createEnv } from '@t3-oss/env-core';
import { z } from 'zod';
import { formatEnvIssues } from './utils/index.js';

// Lista separada por comas, sin espacios ni elementos vacíos.
const commaList = z
  .string()
  .default('')
  .transform((value) =>
    value
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0),
  );

/**
 * Variables de entorno de la api, validadas y tipadas al arrancar. Solo `src/config/` lee `process.env`.
 * Para booleanos usa `z.enum(['true', 'false'])` con `transform`: `z.coerce.boolean()` convierte "false" en `true`.
 */
export const env = createEnv({
  server: {
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65_535).default(3001),
    // Vacías se aceptan en development y test; `validateConfig` las exige en production.
    DATABASE_URL: z.string().default(''),
    BETTER_AUTH_SECRET: z.string().default(''),
    BETTER_AUTH_URL: z.url().default('http://localhost:3001'),
    TRUSTED_ORIGINS: commaList,
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
  onValidationError: (issues) => {
    throw new Error(`Invalid environment variables: ${formatEnvIssues(issues)}`);
  },
});

export type Env = typeof env;
