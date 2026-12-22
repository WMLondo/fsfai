import { ApiProperty } from '@nestjs/swagger';
import { ReadinessChecksDto } from './readiness-checks.dto.js';

export class ReadinessDto {
  @ApiProperty({
    enum: ['ok', 'error'],
    description: '`ok` (200) si todas las dependencias responden; si no, `error` (503).',
  })
  status: 'ok' | 'error';

  @ApiProperty({ type: ReadinessChecksDto })
  checks: ReadinessChecksDto;
}
