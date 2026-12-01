import { io, Socket } from 'socket.io-client';
import { getAccessToken } from './api-client';
import { getApiBaseUrl } from './api-url';

const REALTIME_URL = `${getApiBaseUrl()}/realtime`;

export interface InboxRealtimeHandlers {
  onEscalated?: (payload: {
    conversationId: string;
    customerSession: string;
    reason: string;
    confidence: number;
  }) => void;
  onClaimed?: (conversation: unknown) => void;
  onMessage?: (message: unknown) => void;
  onCustomerMessage?: (message: unknown) => void;
  onClosed?: (conversation: unknown) => void;
}

export function connectTenantInboxSocket(
  tenantId: string,
  handlers: InboxRealtimeHandlers,
): Socket {
  const token = getAccessToken();
  const socket = io(REALTIME_URL, {
    transports: ['websocket', 'polling'],
    withCredentials: true,
    auth: token ? { token } : undefined,
  });

  socket.on('connect', () => {
    socket.emit('joinTenantInbox', { tenantId });
  });

  if (handlers.onEscalated) {
    socket.on('handoff:escalated', handlers.onEscalated);
  }
  if (handlers.onClaimed) {
    socket.on('handoff:claimed', handlers.onClaimed);
  }
  if (handlers.onMessage) {
    socket.on('handoff:message', handlers.onMessage);
  }
  if (handlers.onCustomerMessage) {
    socket.on('handoff:customer_message', handlers.onCustomerMessage);
  }
  if (handlers.onClosed) {
    socket.on('handoff:closed', handlers.onClosed);
  }

  return socket;
}
