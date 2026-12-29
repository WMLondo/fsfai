import type { ConfigOverrides } from '../config.js';
import { env } from '../env.js';

export const config: ConfigOverrides = {
  // El contrato describe todas las rutas y no pasa por los guards: en production solo se publica si se pide.
  docs: {
    enabled: env.API_DOCS_ENABLED ?? false,
  },
  logger: {
    level: 'info',
    pretty: false,
  },
};
