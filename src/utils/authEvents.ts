/**
 * Event emitter simple pour les événements d'authentification
 * Compatible React Native - ne nécessite pas le module Node.js 'events'
 */
class AuthEventEmitter {
  private listeners: Map<string, Set<() => void>> = new Map();

  emit(eventName: string) {
    const eventListeners = this.listeners.get(eventName);
    if (eventListeners) {
      eventListeners.forEach((callback) => {
        try {
          callback();
        } catch (error) {
          console.error(`Error in ${eventName} listener:`, error);
        }
      });
    }
  }

  on(eventName: string, callback: () => void) {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName)!.add(callback);
  }

  off(eventName: string, callback: () => void) {
    const eventListeners = this.listeners.get(eventName);
    if (eventListeners) {
      eventListeners.delete(callback);
      if (eventListeners.size === 0) {
        this.listeners.delete(eventName);
      }
    }
  }

  emitSessionExpired() {
    this.emit('sessionExpired');
  }

  onSessionExpired(callback: () => void) {
    this.on('sessionExpired', callback);
  }

  removeSessionExpiredListener(callback: () => void) {
    this.off('sessionExpired', callback);
  }
}

export const authEvents = new AuthEventEmitter();
