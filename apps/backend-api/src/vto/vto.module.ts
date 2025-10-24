import { Module } from '@nestjs/common';
import { VTOController } from './vto.controller';
import { VTOService } from './vto.service';
import { DriversModule } from '../drivers/drivers.module';
import { RoutesModule } from '../routes/routes.module';

/**
 * Establish VTO (Voluntary Time Off) workflow module to support offer-acceptance-replacement flow.
 * Best for: Automated VTO management with ADP logging and driver replacement assignment.
 */
@Module({
  imports: [DriversModule, RoutesModule],
  controllers: [VTOController],
  providers: [VTOService],
  exports: [VTOService],
})
export class VTOModule {}
