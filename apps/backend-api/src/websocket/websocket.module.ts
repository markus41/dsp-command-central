import { Module } from '@nestjs/common';
import { RouteGateway } from './gateways/route.gateway';

/**
 * Establish WebSocket module to support real-time route status updates.
 * Best for: Live dashboard updates when route progress, location, or status changes.
 */
@Module({
  providers: [RouteGateway],
})
export class WebSocketModule {}
