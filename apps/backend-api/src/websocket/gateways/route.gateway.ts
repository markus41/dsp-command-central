import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

/**
 * Establish WebSocket gateway to support real-time route status broadcasting.
 * Best for: Live dashboard updates when routes change status, progress, or color.
 */
@WebSocketGateway({
  cors: {
    origin: '*', // For demo; production should restrict to dashboard URL
  },
  namespace: 'routes',
})
export class RouteGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log(`[WebSocket] Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`[WebSocket] Client disconnected: ${client.id}`);
  }

  /**
   * Establish route subscription to support room-based filtering.
   * Best for: Clients subscribing to specific dates or areas for targeted updates.
   */
  @SubscribeMessage('subscribe:routes')
  handleSubscribeRoutes(client: Socket, payload: { date?: string; area?: string }) {
    const room = this.getRoomName(payload.date, payload.area);
    client.join(room);
    console.log(`[WebSocket] Client ${client.id} subscribed to ${room}`);
    return { event: 'subscribed', room };
  }

  /**
   * Establish route update broadcast to notify all subscribed clients.
   * Best for: Real-time dashboard synchronization when route status changes.
   */
  emitRouteUpdate(route: any) {
    const dateStr = new Date(route.date).toISOString().split('T')[0];
    const rooms = [
      'all',
      `date:${dateStr}`,
      `area:${route.area}`,
      `date:${dateStr}:area:${route.area}`,
    ];

    rooms.forEach((room) => {
      this.server.to(room).emit('route:updated', route);
    });
  }

  /**
   * Establish rescue assignment broadcast to notify all subscribed clients.
   * Best for: Real-time alerts when rescue operations are initiated.
   */
  emitRescueAssigned(rescue: any) {
    this.server.emit('rescue:assigned', rescue);
  }

  /**
   * Establish VTO offer broadcast to notify relevant drivers.
   * Best for: Push notifications when VTO offers are created or accepted.
   */
  emitVTOOffer(vtoOffer: any) {
    this.server.emit('vto:offered', vtoOffer);
  }

  private getRoomName(date?: string, area?: string): string {
    if (date && area) {
      return `date:${date}:area:${area}`;
    }
    if (date) {
      return `date:${date}`;
    }
    if (area) {
      return `area:${area}`;
    }
    return 'all';
  }
}
