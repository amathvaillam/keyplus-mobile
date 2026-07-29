import { apiClient } from '../api/client';
import { Service, BookedService, ServiceCategory, ServiceStatus } from '../types/service.types';

export interface ServiceFilters {
  category?: ServiceCategory;
  active?: boolean;
}

export interface CreateBookingPayload {
  serviceId: string;
  scheduledDate: string;
  endDate?: string;
  notes?: string;
}

/**
 * Repository pour les services résidentiels
 */
export class ServiceRepository {
  /**
   * Récupérer tous les services
   */
  async getAll(filters?: ServiceFilters): Promise<Service[]> {
    const params: Record<string, string> = {};
    if (filters?.category) params.category = filters.category;
    if (filters?.active !== undefined) params.active = String(filters.active);

    const response = await apiClient.get<Service[]>('/services', { params });
    return (response.data ?? []).map(this.mapService);
  }

  /**
   * Récupérer un service par ID
   */
  async getById(id: string): Promise<Service> {
    const response = await apiClient.get<Service>(`/services/${id}`);
    return this.mapService(response.data!);
  }

  /**
   * Récupérer les réservations de l'utilisateur
   */
  async getBookings(filters?: { status?: ServiceStatus }): Promise<BookedService[]> {
    const response = await apiClient.get<BookedService[]>('/services/bookings', {
      params: filters,
    });
    return (response.data ?? []).map(this.mapBooking);
  }

  /**
   * Créer une réservation
   */
  async createBooking(data: CreateBookingPayload): Promise<BookedService> {
    const response = await apiClient.post<BookedService>('/services/bookings', data);
    return this.mapBooking(response.data!);
  }

  /**
   * Mettre à jour une réservation
   */
  async updateBooking(id: string, data: { status?: ServiceStatus; cancelReason?: string }): Promise<BookedService> {
    const response = await apiClient.patch<BookedService>(`/services/bookings/${id}`, data);
    return this.mapBooking(response.data!);
  }

  /**
   * Mapper la réponse API en Service mobile
   */
  private mapService(raw: any): Service {
    return {
      id: raw.id,
      name: raw.name,
      provider: raw.provider,
      description: raw.description,
      category: raw.category || 'other',
      image: raw.imageUrl || 'https://picsum.photos/id/160/600/400',
      rating: raw.rating || 0,
      reviewCount: raw.reviewCount || raw.review_count || 0,
      pricingType: raw.pricingType || raw.pricing_type || 'fixed',
      price: raw.price,
      minHours: raw.minHours || raw.min_hours,
      currency: raw.currency || 'USD',
      availability: raw.availability || '',
    };
  }

  /**
   * Mapper la réponse API en BookedService mobile
   */
  private mapBooking(raw: any): BookedService {
    return {
      id: raw.id,
      serviceId: raw.serviceId || raw.service_id,
      serviceName: raw.service?.name || raw.serviceName || '',
      providerName: raw.service?.provider || raw.providerName || '',
      status: raw.status?.toLowerCase() as ServiceStatus || 'pending',
      scheduledDate: raw.scheduledDate || raw.scheduled_date,
      endDate: raw.endDate || raw.end_date,
      completedDate: raw.completedDate || raw.completed_date,
      amount: raw.amount,
      currency: raw.currency || 'USD',
    };
  }
}

export const serviceRepository = new ServiceRepository();
