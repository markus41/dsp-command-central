import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Establish custom decorator to extract authenticated user from request context.
 * Best for: Simplified access to current user in controller methods.
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
