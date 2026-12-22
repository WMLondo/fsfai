import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { ReadinessDto } from '../src/health/dto/index.js';
import { HealthController, HealthService } from '../src/health/index.js';

// Con HealthService simulado: el e2e de /health no necesita base de datos.
describe('/health (e2e)', () => {
  let app: INestApplication;
  const readiness = vi.fn<() => Promise<ReadinessDto>>();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: HealthService, useValue: { readiness } }],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health responde 200 con { status: "ok" }', async () => {
    await request(app.getHttpServer()).get('/health').expect(200).expect({ status: 'ok' });
  });

  it('GET /health/ready responde 200 si todo responde', async () => {
    readiness.mockResolvedValue({ status: 'ok', checks: { postgres: 'up' } });
    await request(app.getHttpServer()).get('/health/ready').expect(200);
  });

  it('GET /health/ready responde 503 si Postgres no responde', async () => {
    readiness.mockResolvedValue({ status: 'error', checks: { postgres: 'down' } });
    await request(app.getHttpServer()).get('/health/ready').expect(503);
  });
});
