import {
  IsString,
  IsDateString,
  IsNumber,
  IsEnum,
  Min,
} from 'class-validator';

/**
 * Establish route creation validation to support daily route assignment.
 * Best for: Type-safe route initialization with driver assignment and area specification.
 */
export class CreateRouteDto {
  @IsString()
  routeCode: string;

  @IsDateString()
  date: string;

  @IsString()
  driverId: string;

  @IsString()
  area: string;

  @IsNumber()
  @Min(1)
  totalStops: number;

  @IsNumber()
  @Min(1)
  totalPackages: number;

  @IsEnum(['NOT_STARTED', 'LOADING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'])
  status?: 'NOT_STARTED' | 'LOADING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
}
