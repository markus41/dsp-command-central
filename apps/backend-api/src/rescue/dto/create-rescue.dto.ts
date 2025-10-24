import { IsString, IsOptional } from 'class-validator';

/**
 * Establish rescue assignment validation to support intervention requests.
 * Best for: Type-safe rescue creation with optional reason specification.
 */
export class CreateRescueDto {
  @IsString()
  struggleRouteId: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
