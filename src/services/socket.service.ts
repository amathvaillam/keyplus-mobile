import { io, Socket } from 'socket.io-client';
import { storageService } from './storage.service';

const SOCKET_URL = process.env.EXPO_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:3001';

/**
 * Events du serveur Socket.IO
 */
export interface SocketEvents {
  // Parking events
  'parking.spot.updated': (data: {
    spotId: string;
    status: string;
    occupiedBy?: string;
  }) => void;

  'parking:status-update': (data: {
    spotId: string;
    zoneId: string;
    newStatus: string;
    previousStatus: string;
    timestamp: string;
    spotDetails?: {
      spotNumber: string;
      type: string;
      level: number;
      section?: string;
    };
  }) => void;

  // Visitor events
  'visitor.arrived': (data: {
    visitorId: string;
    visitorName: string;
    accessCode: string;
    timestamp: string;
  }) => void;

  'visitor.departed': (data: {
    visitorId: string;
    timestamp: string;
  }) => void;

  // Invitation events
  'invitation.created': (data: {
    invitationId: string;
    visitorName: string;
  }) => void;

  'invitation.updated': (data: {
    invitationId: string;
    status: string;
  }) => void;

  'invitation.expired': (data: {
    invitationId: string;
    visitorName: string;
  }) => void;

  // Notification events
  'notification:new': (data: {
    type: string;
    data: {
      id: string;
      title: string;
      message: string;
      priority: string;
      category: string;
      metadata?: Record<string, any>;
    };
    timestamp: string;
  }) => void;

  // Hub events
  'hub:announcement:new': (data: {
    type: string;
    data: { id: string; title: string; category: string };
    timestamp: string;
  }) => void;

  'hub:announcement:updated': (data: {
    type: string;
    data: { id: string };
    timestamp: string;
  }) => void;

  'hub:announcement:deleted': (data: {
    type: string;
    data: { id: string };
    timestamp: string;
  }) => void;

  'hub:reaction:updated': (data: {
    type: string;
    data: { postId: string; likesCount: number };
    timestamp: string;
  }) => void;

  'hub:comment:new': (data: {
    type: string;
    data: { postId: string; commentsCount: number };
    timestamp: string;
  }) => void;

  'hub:poll:voted': (data: {
    type: string;
    data: { postId: string; totalVotes: number };
    timestamp: string;
  }) => void;

  // Shared-space reservation events
  'shared-space:reservation:new': (data: {
    reservationId: string;
    userName: string;
    spaceName: string;
    status: string;
    timestamp: string;
  }) => void;

  'shared-space:reservation:status': (data: {
    reservationId: string;
    status: string;
    spaceName: string;
    timestamp: string;
  }) => void;

  'shared-space:reservation:cancelled': (data: {
    reservationId: string;
    spaceName: string;
    timestamp: string;
  }) => void;

  'shared-space:reservation:queue-update': (data: {
    spaceId: string;
    spaceName: string;
    positions: Record<string, number>;
  }) => void;

  // Maintenance events
  'maintenance:ticket:created': (data: {
    ticketId: string;
    type: string;
    priority: string;
    title: string;
    reportedBy: string;
  }) => void;

  'maintenance:ticket:updated': (data: {
    ticketId: string;
    status: string;
    assignedTo?: string;
  }) => void;

  'maintenance:message:new': (data: {
    ticketId: string;
    messageId: string;
    authorId: string;
    isStaff: boolean;
  }) => void;

  // Service events
  'service:created': (data: {
    serviceId: string;
    name: string;
    category: string;
  }) => void;

  'service:updated': (data: {
    serviceId: string;
    name: string;
    isActive: boolean;
  }) => void;

  'service:deleted': (data: {
    serviceId: string;
  }) => void;

  'service:booking:created': (data: {
    bookingId: string;
    serviceId: string;
    serviceName: string;
    userName: string;
    status: string;
  }) => void;

  'service:booking:updated': (data: {
    bookingId: string;
    serviceId: string;
    serviceName: string;
    status: string;
    userId: string;
  }) => void;
}

/**
 * Service Socket.IO pour la communication temps réel
 */
class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private listeners: Map<string, Set<(...args: any[]) => void>> = new Map();
  private wrappedCallbacks: Map<(...args: any[]) => void, (...args: any[]) => void> = new Map();

  /**
   * Connecter au serveur Socket.IO
   */
  async connect(): Promise<void> {
    if (this.socket?.connected) {
      console.log('✅ Socket already connected');
      return;
    }

    try {
      const token = await storageService.getAccessToken();

      if (!token) {
        console.warn('⚠️ No token available for socket connection');
        return;
      }

      console.log('🔌 Attempting to connect to Socket.IO:', SOCKET_URL);
      console.log('🔑 Token available:', !!token);

      // Detect if using localhost/USB mode (ADB reverse doesn't support websocket upgrade well)
      const isLocalhost = SOCKET_URL.includes('localhost') || SOCKET_URL.includes('127.0.0.1');
      const transports = isLocalhost ? ['polling'] : ['websocket', 'polling'];

      console.log('🔧 Transport mode:', isLocalhost ? 'USB (polling only)' : 'WiFi (websocket + polling)');
      console.log('🚀 Transports:', transports);

      // Configuration adaptée selon le mode (USB vs WiFi)
      const socketConfig = {
        auth: { token },
        transports: transports,
        upgrade: !isLocalhost,
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: this.maxReconnectAttempts,
        timeout: 20000,
        // USB mode needs shorter intervals due to ADB reverse limitations
        ...(isLocalhost && {
          pingInterval: 10000,  // Ping every 10s instead of default 25s
          pingTimeout: 5000,    // Wait 5s for pong instead of default 20s
          forceNew: false,      // Reuse existing connection
          autoConnect: true,
        })
      };

      console.log('📋 Socket config:', JSON.stringify(socketConfig, null, 2));

      this.socket = io(SOCKET_URL, socketConfig);

      console.log('✅ Socket.IO client created');

      this.setupEventListeners();
    } catch (error) {
      console.error('❌ Socket connection error:', error);
    }
  }

  /**
   * Configurer les event listeners
   */
  private setupEventListeners(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('✅ Socket connected successfully!');
      console.log('   Socket ID:', this.socket?.id);
      console.log('   Transport:', this.socket?.io.engine.transport.name);
      this.reconnectAttempts = 0;
      // Re-apply any listeners that were registered before connection
      this.reapplyListeners();
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
      console.log('   Details:', {
        connected: this.socket?.connected,
        disconnected: this.socket?.disconnected
      });

      // Tenter de reconnecter si déconnexion inattendue
      if (reason === 'io server disconnect') {
        console.log('🔄 Server disconnected client, attempting reconnection...');
        this.socket?.connect();
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error.message);
      console.error('   Error type:', error.constructor.name);
      console.error('   Attempt:', this.reconnectAttempts + 1, '/', this.maxReconnectAttempts);
      this.reconnectAttempts++;

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('❌ Max reconnection attempts reached - giving up');
        this.disconnect();
      }
    });

    this.socket.on('error', (error) => {
      console.error('❌ Socket error:', error);
    });

    // Log when transport upgrades (polling -> websocket) - only in WiFi mode
    this.socket.io.engine.on('upgrade', (transport: any) => {
      console.log('⬆️ Transport upgraded to:', transport.name);
    });

    // Log successful polling in USB mode
    this.socket.io.engine.on('poll', () => {
      if (SOCKET_URL.includes('localhost') || SOCKET_URL.includes('127.0.0.1')) {
        console.log('📡 Polling for updates... (USB mode)');
      }
    });
  }

  /**
   * S'abonner à un événement
   * Stores the listener and applies it to socket if connected.
   * If not yet connected, it will be applied on connect via reapplyListeners().
   */
  on<K extends keyof SocketEvents>(event: K, callback: SocketEvents[K]): void {
    // Always store the listener
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)?.add(callback);

    // Create a wrapped callback for logging and store the mapping
    const wrappedCallback = (...args: any[]) => {
      (callback as any)(...args);
    };
    this.wrappedCallbacks.set(callback as any, wrappedCallback);

    // Register on socket if available
    if (this.socket) {
      this.socket.on(event, wrappedCallback);
    }
  }

  /**
   * Se désabonner d'un événement
   */
  off<K extends keyof SocketEvents>(event: K, callback?: SocketEvents[K]): void {
    if (callback) {
      // Remove wrapped callback from socket
      const wrapped = this.wrappedCallbacks.get(callback as any);
      if (wrapped && this.socket) {
        this.socket.off(event, wrapped as any);
      }
      this.wrappedCallbacks.delete(callback as any);
      this.listeners.get(event)?.delete(callback);
    } else {
      // Remove all listeners for this event
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        for (const cb of callbacks) {
          const wrapped = this.wrappedCallbacks.get(cb);
          if (wrapped && this.socket) {
            this.socket.off(event, wrapped as any);
          }
          this.wrappedCallbacks.delete(cb);
        }
      }
      if (this.socket) this.socket.off(event);
      this.listeners.delete(event);
    }
  }

  /**
   * Re-apply all stored listeners to the socket (called on connect/reconnect)
   */
  private reapplyListeners(): void {
    if (!this.socket) return;
    for (const [event, callbacks] of this.listeners.entries()) {
      for (const callback of callbacks) {
        let wrapped = this.wrappedCallbacks.get(callback);
        if (!wrapped) {
          wrapped = (...args: any[]) => (callback as any)(...args);
          this.wrappedCallbacks.set(callback, wrapped);
        }
        this.socket.on(event, wrapped);
      }
    }
    console.log(`📡 Re-applied ${this.listeners.size} event listener groups to socket`);
  }

  /**
   * Émettre un événement
   */
  emit(event: string, data?: any): void {
    if (!this.socket?.connected) {
      console.warn(`⚠️ Cannot emit ${event}: Socket not connected`);
      return;
    }

    this.socket.emit(event, data);
  }

  /**
   * Déconnecter le socket
   */
  disconnect(): void {
    if (this.socket) {
      // Cleanup tous les listeners trackés
      this.listeners.forEach((callbacks, event) => {
        callbacks.forEach((callback) => {
          this.socket?.off(event, callback as any);
        });
      });
      this.listeners.clear();

      this.socket.disconnect();
      this.socket = null;
      console.log('🔌 Socket disconnected and listeners cleaned up');
    }
  }

  /**
   * Vérifier si le socket est connecté
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Rejoindre une room
   */
  joinRoom(roomId: string): void {
    this.emit('join', { room: roomId });
  }

  /**
   * Quitter une room
   */
  leaveRoom(roomId: string): void {
    this.emit('leave', { room: roomId });
  }
}

export const socketService = new SocketService();
