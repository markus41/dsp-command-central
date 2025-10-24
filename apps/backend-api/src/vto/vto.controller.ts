import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { VTOService } from './vto.service';
import { CreateVTOOfferDto } from './dto/create-vto-offer.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

/**
 * Establish VTO workflow endpoints to support offer management and acceptance flow.
 * Best for: Owner/dispatcher VTO administration with driver self-service acceptance.
 */
@Controller('vto')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VTOController {
  constructor(private readonly vtoService: VTOService) {}

  @Post('offers')
  @Roles('OWNER', 'DISPATCHER')
  createOffer(@Body() createVTOOfferDto: CreateVTOOfferDto) {
    return this.vtoService.createOffer(createVTOOfferDto);
  }

  @Get('offers')
  findAll(
    @Query('driverId') driverId?: string,
    @Query('status') status?: string,
  ) {
    return this.vtoService.findAll({ driverId, status });
  }

  @Get('offers/:id')
  findOne(@Param('id') id: string) {
    return this.vtoService.findOne(id);
  }

  @Patch('offers/:id/accept')
  @Roles('DRIVER', 'OWNER', 'DISPATCHER')
  acceptOffer(@Param('id') id: string) {
    return this.vtoService.acceptOffer(id);
  }

  @Patch('offers/:id/decline')
  @Roles('DRIVER', 'OWNER', 'DISPATCHER')
  declineOffer(@Param('id') id: string) {
    return this.vtoService.declineOffer(id);
  }

  @Post('cleanup-expired')
  @Roles('OWNER', 'DISPATCHER')
  cleanupExpired() {
    return this.vtoService.markExpiredOffers();
  }
}
