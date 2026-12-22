import type { Config } from './config.js';

/**
 * Lanza un Error si la configuración es inválida: la api no arranca con una config inválida.
 * El tipo y el rango de cada variable ya los valida `env.ts`; aquí van las reglas entre varias variables.
 */
export function validateConfig(config: Config): Config {
  if (config.env !== 'production') {
    return config;
  }
  if (!config.database.url) {
    throw new Error('Invalid config: DATABASE_URL is required in production');
  }
  if (!config.auth.secret) {
    throw new Error('Invalid config: BETTER_AUTH_SECRET is required in production');
  }
  return config;
}
