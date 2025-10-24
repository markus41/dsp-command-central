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
import { RoutesService } from './routes.service';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

/**
 * Establish route management endpoints to support daily operations and real-time monitoring.
 * Best for: Owner/dispatcher dashboard with live route status and rescue triggers.
 */
@Controller('routes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  @Post()
  @Roles('OWNER', 'DISPATCHER')
  create(@Body() createRouteDto: CreateRouteDto) {
    return this.routesService.create(createRouteDto);
  }

  @Get()
  findAll(
    @Query('date') date?: string,
    @Query('status') status?: string,
    @Query('area') area?: string,
    @Query('color') color?: string,
  ) {
    return this.routesService.findAll({ date, status, area, color });
  }

  @Get('dashboard')
  @Roles('OWNER', 'DISPATCHER')
  getDashboard(@Query('date') date?: string) {
    const targetDate = date ? new Date(date) : new Date();
    return this.routesService.getDashboardSummary(targetDate);
  }

  @Get('rescue-needed')
  @Roles('OWNER', 'DISPATCHER')
  getNeedingRescue(@Query('area') area?: string) {
    return this.routesService.getNeedingRescue(area);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.routesService.findOne(id);
  }

  @Patch(':id')
  @Roles('OWNER', 'DISPATCHER', 'DRIVER')
  update(@Param('id') id: string, @Body() updateRouteDto: UpdateRouteDto) {
    return this.routesService.update(id, updateRouteDto);
  }

  @Patch(':id/location')
  @Roles('DRIVER')
  updateLocation(
    @Param('id') id: string,
    @Body() body: { lat: number; lng: number },
  ) {
    return this.routesService.updateLocation(id, body.lat, body.lng);
  }

  @Patch(':id/progress')
  @Roles('DRIVER')
  updateProgress(
    @Param('id') id: string,
    @Body() body: { completedStops: number; completedPackages: number },
  ) {
    return this.routesService.updateProgress(
      id,
      body.completedStops,
      body.completedPackages,
    );
  }
}
