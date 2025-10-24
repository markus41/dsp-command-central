import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { DriversService } from './drivers.service';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

/**
 * Establish driver management endpoints to support roster operations and performance tracking.
 * Best for: Owner/dispatcher access to driver CRUD operations and analytics.
 */
@Controller('drivers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Post()
  @Roles('OWNER', 'DISPATCHER')
  create(@Body() createDriverDto: CreateDriverDto) {
    return this.driversService.create(createDriverDto);
  }

  @Get()
  findAll(
    @Query('status') status?: string,
    @Query('performanceTier') performanceTier?: string,
    @Query('area') area?: string,
  ) {
    return this.driversService.findAll({ status, performanceTier, area });
  }

  @Get('stats')
  @Roles('OWNER', 'DISPATCHER')
  getStats() {
    return this.driversService.getPerformanceStats();
  }

  @Get('available/:area')
  @Roles('OWNER', 'DISPATCHER')
  getAvailable(
    @Param('area') area: string,
    @Query('tier') tier?: string,
  ) {
    return this.driversService.findAvailableDrivers(area, tier);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.driversService.findOne(id);
  }

  @Patch(':id')
  @Roles('OWNER', 'DISPATCHER')
  update(@Param('id') id: string, @Body() updateDriverDto: UpdateDriverDto) {
    return this.driversService.update(id, updateDriverDto);
  }

  @Delete(':id')
  @Roles('OWNER')
  remove(@Param('id') id: string) {
    return this.driversService.remove(id);
  }
}
