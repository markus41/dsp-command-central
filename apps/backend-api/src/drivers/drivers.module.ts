import { Module } from '@nestjs/common';
import { DriversController } from './drivers.controller';
import { DriversService } from './drivers.service';

/**
 * Establish driver management module to support CRUD operations and performance tracking.
 * Best for: Centralized driver roster management with performance metrics and specialization tracking.
 */
@Module({
  controllers: [DriversController],
  providers: [DriversService],
  exports: [DriversService],
})
export class DriversModule {}
