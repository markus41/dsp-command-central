import { IsEmail, IsString, MinLength } from 'class-validator';

/**
 * Establish login request validation to support secure credential handling.
 * Best for: Type-safe login payload validation with automatic error responses.
 */
export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}
