import { apiClient } from '../api/client';

export interface VisitorInfo {
  id: string;
  name: string;
  plateNumber?: string;
  phone?: string;
  expectedArrival: string;
  status: string;
  accessCode: string;
  invitedByUser: {
    id: string;
    name: string;
    unitNumber: string;
    organizationId: string;
  };
}

export interface CheckInRequest {
  accessCode: string;
  plateNumber: string;
  barrierId?: string;
}

export interface CheckInResponse {
  visitor: {
    id: string;
    name: string;
    plateNumber: string;
    status: string;
    actualArrival: string;
    invitedBy: string;
    unitNumber: string;
  };
  barrier: {
    id: string;
    name: string;
    code: string;
  } | null;
  barrierOpened: boolean;
}

/**
 * Repository pour le contrôle d'accès par les agents de sécurité
 */
export class SecurityCheckRepository {
  /**
   * Vérifier un code d'accès (scan QR ou saisie manuelle)
   */
  async verifyCode(code: string): Promise<VisitorInfo> {
    const response = await apiClient.get<VisitorInfo>(
      `/security-check/verify/${code}`
    );
    return response.data || response;
  }

  /**
   * Enregistrer l'arrivée du visiteur et ouvrir la barrière
   */
  async checkIn(data: CheckInRequest): Promise<CheckInResponse> {
    const response = await apiClient.post<CheckInResponse>(
      '/security-check/checkin',
      data
    );
    return response.data || response;
  }
}

export const securityCheckRepository = new SecurityCheckRepository();
