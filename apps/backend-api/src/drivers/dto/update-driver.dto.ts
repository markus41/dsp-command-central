import { PartialType } from '@nestjs/mapped-types';
import { CreateDriverDto } from './create-driver.dto';
import { IsEnum, IsOptional } from 'class-validator';

/**
 * Establish driver update validation to support roster modifications.
 * Best for: Partial updates to driver records with status management.
 */
export class UpdateDriverDto extends PartialType(CreateDriverDto) {
  @IsOptional()
  @IsEnum(['ACTIVE', 'AVAILABLE', 'ON_ROUTE', 'OFF_DUTY', 'INACTIVE'])
  status?: 'ACTIVE' | 'AVAILABLE' | 'ON_ROUTE' | 'OFF_DUTY' | 'INACTIVE';
}
