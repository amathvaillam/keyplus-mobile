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
  'notification.new': (data: {
    id: string;
    title: string;
    body: string;
    type: string;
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
   */
  on<K extends keyof SocketEvents>(event: K, callback: SocketEvents[K]): void {
    if (!this.socket) {
      console.warn(`⚠️ Cannot subscribe to ${event}: Socket not connected`);
      return;
    }

    console.log(`📡 Subscribing to event: ${event}`);

    // Track listener pour cleanup
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)?.add(callback);

    // Wrap callback to add logging
    const wrappedCallback = (...args: any[]) => {
      console.log(`🔔 Event received: ${event}`, JSON.stringify(args[0], null, 2));
      (callback as any)(...args);
    };

    this.socket.on(event, wrappedCallback);
  }

  /**
   * Se désabonner d'un événement
   */
  off<K extends keyof SocketEvents>(event: K, callback?: SocketEvents[K]): void {
    if (!this.socket) return;

    if (callback) {
      this.socket.off(event, callback as any);
      this.listeners.get(event)?.delete(callback);
    } else {
      this.socket.off(event);
      this.listeners.delete(event);
    }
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
