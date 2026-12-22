import { Test } from '@nestjs/testing';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: HealthService, useValue: { readiness: vi.fn() } }],
    }).compile();

    controller = moduleRef.get(HealthController);
  });

  it('devuelve { status: "ok" }', () => {
    expect(controller.check()).toEqual({ status: 'ok' });
  });
});
