import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';

/**
 * No imports: `DataSource` is registered globally by `TypeOrmModule.forRoot`, and
 * the probe must work even while that connection is failing.
 */
@Module({
  controllers: [HealthController],
})
export class HealthModule {}
