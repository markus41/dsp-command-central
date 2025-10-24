import { IsEmail, IsString, MinLength, IsEnum, IsOptional } from 'class-validator';

/**
 * Establish registration request validation to support new user account creation.
 * Best for: Type-safe registration payload with role assignment.
 */
export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  @MinLength(2)
  name: string;

  @IsOptional()
  @IsEnum(['OWNER', 'DISPATCHER', 'DRIVER', 'ADMIN'])
  role?: 'OWNER' | 'DISPATCHER' | 'DRIVER' | 'ADMIN';
}
