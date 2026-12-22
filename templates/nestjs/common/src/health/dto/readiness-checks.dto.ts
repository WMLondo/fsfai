import { ApiProperty } from '@nestjs/swagger';
import type { CheckState } from '../types/index.js';

export class ReadinessChecksDto {
  @ApiProperty({ enum: ['up', 'down'] })
  postgres: CheckState;
}
