import { Injectable, Inject } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { type Database, DRIZZLE } from '../database/index.js';
import { withTimeout } from '../shared/index.js';
import { CHECK_TIMEOUT_MS } from './constants/index.js';
import type { ReadinessDto } from './dto/index.js';
import type { CheckState } from './types/index.js';

/** Comprueba las dependencias de la api para `GET /health/ready`. Nunca expone los mensajes de error. */
@Injectable()
export class HealthService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  async readiness(): Promise<ReadinessDto> {
    const postgres = await this.check(() => this.db.execute(sql`select 1`));
    const checks = { postgres };
    const status = Object.values(checks).every((state) => state === 'up') ? 'ok' : 'error';
    return { status, checks };
  }

  private async check(probe: () => Promise<unknown>): Promise<CheckState> {
    try {
      await withTimeout(probe(), CHECK_TIMEOUT_MS);
      return 'up';
    } catch {
      return 'down';
    }
  }
}
