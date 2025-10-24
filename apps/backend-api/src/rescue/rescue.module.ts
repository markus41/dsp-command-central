import { Module } from '@nestjs/common';
import { RescueController } from './rescue.controller';
import { RescueService } from './rescue.service';
import { DriversModule } from '../drivers/drivers.module';
import { RoutesModule } from '../routes/routes.module';

/**
 * Establish rescue operations module to support automatic driver assignment for struggling routes.
 * Best for: Proximity-based rescue matching with performance tier scoring (6+ stops behind trigger).
 */
@Module({
  imports: [DriversModule, RoutesModule],
  controllers: [RescueController],
  providers: [RescueService],
  exports: [RescueService],
})
export class RescueModule {}
