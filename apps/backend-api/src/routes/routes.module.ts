import { Module } from '@nestjs/common';
import { RoutesController } from './routes.controller';
import { RoutesService } from './routes.service';

/**
 * Establish route management module to support daily route assignments and real-time tracking.
 * Best for: Route lifecycle management with color-coded status and behind-schedule monitoring.
 */
@Module({
  controllers: [RoutesController],
  providers: [RoutesService],
  exports: [RoutesService],
})
export class RoutesModule {}
