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
import { RescueService } from './rescue.service';
import { CreateRescueDto } from './dto/create-rescue.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

/**
 * Establish rescue operations endpoints to support intervention assignment and tracking.
 * Best for: Owner/dispatcher rescue coordination with real-time status updates.
 */
@Controller('rescue')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RescueController {
  constructor(private readonly rescueService: RescueService) {}

  @Post('assignments')
  @Roles('OWNER', 'DISPATCHER')
  createRescue(@Body() createRescueDto: CreateRescueDto) {
    return this.rescueService.createRescue(createRescueDto);
  }

  @Get('assignments')
  findAll(
    @Query('date') date?: string,
    @Query('area') area?: string,
    @Query('successful') successful?: string,
  ) {
    return this.rescueService.findAll({
      date,
      area,
      successful: successful === 'true' ? true : successful === 'false' ? false : undefined,
    });
  }

  @Get('summary')
  @Roles('OWNER', 'DISPATCHER')
  getSummary(@Query('date') date?: string) {
    const targetDate = date ? new Date(date) : new Date();
    return this.rescueService.getRescueSummary(targetDate);
  }

  @Get('assignments/:id')
  findOne(@Param('id') id: string) {
    return this.rescueService.findOne(id);
  }

  @Patch('assignments/:id/complete')
  @Roles('DRIVER', 'OWNER', 'DISPATCHER')
  completeRescue(
    @Param('id') id: string,
    @Body() body: { actualPackages: number; successful: boolean },
  ) {
    return this.rescueService.completeRescue(
      id,
      body.actualPackages,
      body.successful,
    );
  }
}
