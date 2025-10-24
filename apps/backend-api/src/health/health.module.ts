import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';

/**
 * Establish health check endpoints to support Azure App Service monitoring.
 * Best for: Readiness and liveness probes for container orchestration.
 */
@Module({
  controllers: [HealthController],
})
export class HealthModule {}
