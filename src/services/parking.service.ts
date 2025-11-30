import { apiClient } from '@/api/client';
import { ApiResponse } from '@/types/api.types';

/**
 * Types pour les statistiques du résident
 */
export interface ResidentStatistics {
  thisMonth: {
    sessions: number;
    totalHours: number;
    averageDurationMinutes: number;
    visitors: number;
  };
  allTime: {
    totalSessions: number;
  };
  current: {
    activeSessions: number;
    activeSessionDetails: {
      spotNumber: string;
      vehiclePlate: string;
      durationMinutes: number;
    }[];
  };
  mySpots: {
    id: string;
    spotNumber: string;
    type: 'PRIMARY' | 'SECONDARY' | 'SHARED' | 'VISITOR';
    level: string;
    section: string;
    isOccupied: boolean;
  }[];
  residence: {
    totalSpots: number;
    occupiedSpots: number;
    availableSpots: number;
    occupancyRate: number;
    suggestion: 'high_occupancy' | 'low_occupancy' | null;
  };
  trends: {
    sessionsByWeek: {
      week: string;
      count: number;
    }[];
  };
}

/**
 * Service pour les opérations liées au parking
 */
class ParkingService {
  /**
   * Récupérer les statistiques du résident connecté
   */
  async getResidentStatistics(): Promise<ApiResponse<ResidentStatistics>> {
    return await apiClient.get<ResidentStatistics>('/parking/resident-stats');
  }

  // Autres méthodes du service parking peuvent être ajoutées ici
}

export const parkingService = new ParkingService();
