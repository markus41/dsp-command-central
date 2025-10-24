import { io, Socket } from 'socket.io-client';

/**
 * Establish WebSocket client to support real-time route status updates.
 * Best for: Live dashboard synchronization when routes change status, progress, or color.
 */
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    socket = io(`${WS_URL}/routes`, {
      transports: ['websocket'],
      autoConnect: false,
    });

    socket.on('connect', () => {
      console.log('[WebSocket] Connected to server');
    });

    socket.on('disconnect', () => {
      console.log('[WebSocket] Disconnected from server');
    });

    socket.on('connect_error', (error) => {
      console.error('[WebSocket] Connection error:', error);
    });
  }

  return socket;
};

export const connectSocket = () => {
  const socket = getSocket();
  if (!socket.connected) {
    socket.connect();
  }
};

export const disconnectSocket = () => {
  if (socket && socket.connected) {
    socket.disconnect();
  }
};

/**
 * Establish route subscription to support targeted real-time updates.
 * Best for: Filtering updates by date or area to reduce bandwidth.
 */
export const subscribeToRoutes = (date?: string, area?: string) => {
  const socket = getSocket();
  socket.emit('subscribe:routes', { date, area });
};

/**
 * Establish route update listener to support dashboard synchronization.
 * Best for: Real-time route card updates without manual refresh.
 */
export const onRouteUpdate = (callback: (route: any) => void) => {
  const socket = getSocket();
  socket.on('route:updated', callback);
  return () => socket.off('route:updated', callback);
};

/**
 * Establish rescue assignment listener to support alert notifications.
 * Best for: Real-time rescue assignment notifications to dispatchers.
 */
export const onRescueAssigned = (callback: (rescue: any) => void) => {
  const socket = getSocket();
  socket.on('rescue:assigned', callback);
  return () => socket.off('rescue:assigned', callback);
};

/**
 * Establish VTO offer listener to support driver notifications.
 * Best for: Real-time VTO offer push to eligible drivers.
 */
export const onVTOOffer = (callback: (vtoOffer: any) => void) => {
  const socket = getSocket();
  socket.on('vto:offered', callback);
  return () => socket.off('vto:offered', callback);
};
