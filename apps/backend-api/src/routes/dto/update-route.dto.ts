import { PartialType } from '@nestjs/mapped-types';
import { CreateRouteDto } from './create-route.dto';
import { IsOptional, IsNumber, IsDateString, IsEnum } from 'class-validator';

/**
 * Establish route update validation to support status changes and progress tracking.
 * Best for: Partial updates to route records with automatic color-coding.
 */
export class UpdateRouteDto extends PartialType(CreateRouteDto) {
  @IsOptional()
  @IsNumber()
  completedStops?: number;

  @IsOptional()
  @IsNumber()
  completedPackages?: number;

  @IsOptional()
  @IsNumber()
  currentLat?: number;

  @IsOptional()
  @IsNumber()
  currentLng?: number;

  @IsOptional()
  @IsDateString()
  startTime?: string;

  @IsOptional()
  @IsNumber()
  behindSchedule?: number;

  @IsOptional()
  @IsEnum(['GREEN', 'YELLOW', 'RED'])
  statusColor?: 'GREEN' | 'YELLOW' | 'RED';
}
