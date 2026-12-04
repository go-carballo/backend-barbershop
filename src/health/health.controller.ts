import {
  Controller,
  Get,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { InjectDataSource } from '@nestjs/typeorm';

export type HealthPayload = {
  status: 'ok' | 'degraded';
  database: 'up' | 'down';
};

/**
 * Liveness probe for the hosting platform. It runs the database check on every
 * request instead of at boot, so a starting container and a container with an
 * unreachable database are distinguishable: the app answers either way.
 */
@ApiTags('Health')
@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  @Get()
  @ApiOperation({
    summary: 'Liveness and database check',
    description:
      'Answers without authentication. 200 when the database responds to a trivial query, 503 when it does not.',
  })
  @ApiOkResponse({
    description: 'Service and database are up.',
    schema: { example: { status: 'ok', database: 'up' } },
  })
  @ApiServiceUnavailableResponse({
    description: 'The database did not answer.',
    schema: { example: { status: 'degraded', database: 'down' } },
  })
  async check(): Promise<HealthPayload> {
    try {
      await this.dataSource.query('SELECT 1');
      return { status: 'ok', database: 'up' };
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'unknown error';
      this.logger.warn(`Health check failed: ${reason}`);
      throw new ServiceUnavailableException({
        status: 'degraded',
        database: 'down',
      });
    }
  }
}
