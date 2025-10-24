import {
  IsString,
  IsEmail,
  IsEnum,
  IsDateString,
  IsArray,
  IsNumber,
  IsOptional,
  Min,
  Max,
} from 'class-validator';

/**
 * Establish driver creation validation to support new driver onboarding.
 * Best for: Type-safe driver registration with performance tier and specialization assignment.
 */
export class CreateDriverDto {
  @IsString()
  employeeId: string;

  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  phone: string;

  @IsDateString()
  hireDate: string;

  @IsEnum(['TOP', 'AVERAGE', 'STRUGGLING'])
  performanceTier: 'TOP' | 'AVERAGE' | 'STRUGGLING';

  @IsArray()
  @IsString({ each: true })
  specializations: string[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(50)
  avgStopsPerHour?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  routeCompletionRate?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  customerSatisfaction?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  rescuesNeeded?: number;
}
