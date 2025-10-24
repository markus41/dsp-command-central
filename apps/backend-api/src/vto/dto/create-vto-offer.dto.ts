import { IsString } from 'class-validator';

/**
 * Establish VTO offer creation validation to support voluntary time-off requests.
 * Best for: Type-safe VTO offer initialization with dispatcher attribution.
 */
export class CreateVTOOfferDto {
  @IsString()
  routeId: string;

  @IsString()
  driverId: string;

  @IsString()
  reason: string;

  @IsString()
  offeredBy: string; // Dispatcher name or "System"
}
