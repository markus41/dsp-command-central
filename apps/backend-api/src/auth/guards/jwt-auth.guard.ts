import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Establish JWT authentication guard to protect routes requiring valid tokens.
 * Best for: Declarative route protection with @UseGuards(JwtAuthGuard) decorator.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
