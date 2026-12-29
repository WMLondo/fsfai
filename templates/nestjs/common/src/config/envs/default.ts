import { env } from '../env.js';

/** Valores comunes a todos los entornos. Cada entorno sobrescribe lo que necesite. */
export const config = {
  port: env.PORT,
  docs: {
    enabled: env.API_DOCS_ENABLED ?? true,
  },
  database: {
    url: env.DATABASE_URL,
  },
  auth: {
    secret: env.BETTER_AUTH_SECRET,
    url: env.BETTER_AUTH_URL,
    trustedOrigins: env.TRUSTED_ORIGINS,
  },
  logger: {
    level: 'info',
    pretty: false,
  },
};
