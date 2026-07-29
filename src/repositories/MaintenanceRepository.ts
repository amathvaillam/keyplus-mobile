import { apiClient } from '../api/client';
import {
  MaintenanceRequest,
  CreateRequestPayload,
  RequestMessage,
  RequestStatus,
  RequestType,
} from '../types/request.types';

export interface MaintenanceFilters {
  status?: RequestStatus;
  type?: RequestType;
}

/**
 * Repository pour la gestion des tickets de maintenance
 */
export class MaintenanceRepository {
  /**
   * Récupérer tous les tickets
   */
  async getAll(filters?: MaintenanceFilters): Promise<MaintenanceRequest[]> {
    const response = await apiClient.get<MaintenanceRequest[]>('/maintenance/tickets', {
      params: filters,
    });
    return response.data ?? [];
  }

  /**
   * Créer un ticket de maintenance
   */
  async create(data: CreateRequestPayload): Promise<MaintenanceRequest> {
    const response = await apiClient.post<MaintenanceRequest>('/maintenance/tickets', data);
    return response.data!;
  }

  /**
   * Mettre à jour un ticket (statut, résolution, assignation)
   */
  async update(id: string, data: {
    status?: RequestStatus;
    resolution?: string;
    assignedTo?: string;
  }): Promise<MaintenanceRequest> {
    const response = await apiClient.patch<MaintenanceRequest>(`/maintenance/tickets/${id}`, data);
    return response.data!;
  }

  /**
   * Récupérer les messages d'un ticket
   */
  async getMessages(ticketId: string): Promise<RequestMessage[]> {
    const response = await apiClient.get<RequestMessage[]>(
      `/maintenance/tickets/${ticketId}/messages`
    );
    return response.data ?? [];
  }

  /**
   * Ajouter un message à un ticket
   */
  async addMessage(ticketId: string, content: string): Promise<RequestMessage> {
    const response = await apiClient.post<RequestMessage>(
      `/maintenance/tickets/${ticketId}/messages`,
      { content }
    );
    return response.data!;
  }
}

export const maintenanceRepository = new MaintenanceRepository();
