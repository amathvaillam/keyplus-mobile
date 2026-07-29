import { apiClient } from '../api/client';
import {
  Invitation,
  CreateInvitationRequest,
  UpdateInvitationRequest,
  InvitationFilters,
} from '../types/invitation.types';

// Type pour les données retournées par l'API (format Visitor)
interface VisitorApiResponse {
  id: string;
  name: string;
  plateNumber?: string | null;
  phone?: string | null;
  notes?: string | null;
  visitorType?: string | null;
  parkingRequired?: boolean | null;
  expectedArrival: string; // ISO datetime
  actualArrival?: string | null;
  actualDeparture?: string | null;
  accessCode: string;
  status: string;
  invitedBy: string;
  createdAt: string;
  updatedAt: string;
  expectedDuration?: number | null;
  invitedByUser?: {
    id: string;
    name: string;
    email: string;
    unitNumber?: string;
  };
}

/**
 * Mapper les données de l'API (Visitor) vers le format attendu par le front (Invitation)
 */
function mapVisitorToInvitation(visitor: VisitorApiResponse): Invitation {
  try {
    const expectedArrival = new Date(visitor.expectedArrival);

    // Vérifier que la date est valide
    if (isNaN(expectedArrival.getTime())) {
      console.error('Invalid expectedArrival date:', visitor.expectedArrival);
      throw new Error('Invalid date format');
    }

    return {
      id: visitor.id,
      visitorName: visitor.name,
      visitorEmail: undefined,
      visitorPhone: visitor.phone ?? undefined,
      phone: visitor.phone ?? undefined,
      email: undefined,
      vehiclePlateNumber: visitor.plateNumber ?? undefined,
      vehicleModel: undefined,
      vehicleColor: undefined,
      visitDate: visitor.expectedArrival,
      visitTimeStart: expectedArrival.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }),
      visitTimeEnd: visitor.expectedDuration
        ? new Date(expectedArrival.getTime() + visitor.expectedDuration * 60 * 60 * 1000)
            .toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: false })
        : '18:00',
      parkingSpotId: undefined,
      parkingRequired: visitor.parkingRequired ?? undefined,
      accessCode: visitor.accessCode,
      qrCode: undefined,
      status: visitor.status as any,
      notes: visitor.notes ?? undefined,
      visitorType: visitor.visitorType as any ?? undefined,
      createdByUserId: visitor.invitedBy,
      organizationId: '',
      createdAt: visitor.createdAt,
      updatedAt: visitor.updatedAt,
      expectedDuration: visitor.expectedDuration ?? undefined,
      actualArrival: visitor.actualArrival ?? undefined,
      actualDeparture: visitor.actualDeparture ?? undefined,
    };
  } catch (error) {
    console.error('Error mapping visitor to invitation:', error, visitor);
    throw error;
  }
}

/**
 * Repository pour la gestion des invitations visiteurs
 */
export class InvitationRepository {
  /**
   * Récupérer toutes mes invitations
   */
  async getAll(filters?: InvitationFilters): Promise<Invitation[]> {
    const response = await apiClient.get<{ data: VisitorApiResponse[] }>('/visitors', {
      params: filters,
    });

    if (!response.data || !Array.isArray(response.data)) {
      console.error('No data in response:', response);
      return [];
    }

    return response.data.map(mapVisitorToInvitation);
  }

  /**
   * Récupérer une invitation par ID
   */
  async getById(id: string): Promise<Invitation> {
    const response = await apiClient.get<VisitorApiResponse>(`/visitors/${id}`);
    return mapVisitorToInvitation(response.data!);
  }

  /**
   * Créer une invitation
   */
  async create(data: CreateInvitationRequest): Promise<Invitation> {
    const response = await apiClient.post<VisitorApiResponse>('/visitors', data);

    if (!response.data) {
      console.error('No data in create response:', response);
      throw new Error('Invalid response from server');
    }

    return mapVisitorToInvitation(response.data);
  }

  /**
   * Mettre à jour une invitation
   */
  async update(id: string, data: UpdateInvitationRequest): Promise<Invitation> {
    const response = await apiClient.put<VisitorApiResponse>(`/visitors/${id}`, data);
    return mapVisitorToInvitation(response.data!);
  }

  /**
   * Cancel une invitation
   */
  async cancel(id: string): Promise<void> {
    await apiClient.delete(`/visitors/${id}`);
  }

  /**
   * Prolonger une invitation
   */
  async extend(id: string, newEndTime: string): Promise<Invitation> {
    const response = await apiClient.put<VisitorApiResponse>(`/visitors/${id}/extend`, {
      visitTimeEnd: newEndTime,
    });
    return mapVisitorToInvitation(response.data!);
  }

  /**
   * Vérifier un code d'accès
   */
  async verifyAccessCode(accessCode: string): Promise<Invitation> {
    const response = await apiClient.get<VisitorApiResponse>(
      `/visitors/verify/${accessCode}`
    );
    return mapVisitorToInvitation(response.data!);
  }

  /**
   * Partager une invitation (SMS, Email, WhatsApp)
   */
  async share(
    id: string,
    method: 'sms' | 'email' | 'whatsapp'
  ): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post<{ success: boolean; message: string }>(
      `/visitors/${id}/share`,
      { method }
    );
    return response.data!;
  }
}

export const invitationRepository = new InvitationRepository();
