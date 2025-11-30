import { apiClient } from '../api/client';
import {
  ParkingSpot,
  ParkingSession,
  ParkingStats,
  ParkingSpotStatus,
} from '../types/parking.types';

/**
 * Repository pour la gestion du parking
 */
export class ParkingRepository {
  /**
   * Récupérer mes places de parking assignées
   */
  async getMySpots(): Promise<any[]> {
    const response = await apiClient.get<any>('/parking/my-spots');
    // L'API retourne { allocations: [...], totalSpots, primarySpots, ... }
    // On extrait le tableau allocations
    return response.data?.allocations || [];
  }

  /**
   * Récupérer les détails d'une place
   */
  async getSpotById(id: string): Promise<ParkingSpot> {
    const response = await apiClient.get<any>(`/parking/spots/${id}`);
    const spotData = response.data!;

    // Transform backend data to match mobile ParkingSpot interface
    return {
      id: spotData.id,
      spotNumber: spotData.spotNumber,
      type: spotData.type,
      status: spotData.isOccupied ? ParkingSpotStatus.OCCUPIED : ParkingSpotStatus.AVAILABLE,
      organizationId: spotData.organizationId || '',
      assignedToUserId: spotData.assignedToUserId,
      assignedToUnit: spotData.assignedToUnit,
      floor: spotData.level?.toString() || spotData.floor,
      section: spotData.section,
      createdAt: spotData.createdAt || new Date().toISOString(),
      updatedAt: spotData.updatedAt || new Date().toISOString(),
      isOccupied: spotData.isOccupied,
    } as ParkingSpot;
  }

  /**
   * Récupérer ma session active
   */
  async getMyActiveSession(): Promise<ParkingSession | null> {
    try {
      const response = await apiClient.get<ParkingSession>(
        '/parking/my-active-session'
      );
      return response.data!;
    } catch (error: any) {
      // Si pas de session active, retourner null
      if (error.statusCode === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Démarrer une session de parking
   */
  async startSession(data: {
    parkingSpotId: string;
    vehicleId: string;
  }): Promise<ParkingSession> {
    // L'API attend spotId au lieu de parkingSpotId
    const response = await apiClient.post<ParkingSession>(
      '/parking/start-session',
      {
        spotId: data.parkingSpotId,
        vehicleId: data.vehicleId
      }
    );
    return response.data!;
  }

  /**
   * Terminer une session de parking
   */
  async endSession(sessionId: string): Promise<ParkingSession> {
    const response = await apiClient.post<ParkingSession>(
      `/parking/end-session/${sessionId}`
    );
    return response.data!;
  }

  /**
   * Récupérer l'historique de parking
   */
  async getHistory(params?: {
    page?: number;
    limit?: number;
  }): Promise<ParkingSession[]> {
    const response = await apiClient.get<ParkingSession[]>('/parking/history', {
      params,
    });
    return response.data!;
  }

  /**
   * Récupérer le plan du parking
   */
  async getParkingMap(): Promise<ParkingSpot[]> {
    const response = await apiClient.get<ParkingSpot[]>('/parking/map');
    return response.data!;
  }

  /**
   * Récupérer les statistiques de parking
   */
  async getStats(): Promise<ParkingStats> {
    const response = await apiClient.get<ParkingStats>('/parking/stats');
    return response.data!;
  }
}

export const parkingRepository = new ParkingRepository();
