import { SetMetadata } from '@nestjs/common';

/**
 * Establish roles decorator to specify required roles for route access.
 * Best for: Declarative role-based authorization with @Roles('OWNER', 'DISPATCHER') syntax.
 */
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
