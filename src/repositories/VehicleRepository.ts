import { apiClient } from '../api/client';
import {
  Vehicle,
  CreateVehicleRequest,
  UpdateVehicleRequest,
} from '../types/vehicle.types';

/**
 * Repository pour la gestion des véhicules
 */
export class VehicleRepository {
  /**
   * Récupérer tous mes véhicules
   */
  async getAll(): Promise<Vehicle[]> {
    const response = await apiClient.get<Vehicle[]>('/vehicles');
    return response.data!;
  }

  /**
   * Récupérer un véhicule par ID
   */
  async getById(id: string): Promise<Vehicle> {
    const response = await apiClient.get<Vehicle>(`/vehicles/${id}`);
    return response.data!;
  }

  /**
   * Créer un véhicule
   */
  async create(data: CreateVehicleRequest): Promise<Vehicle> {
    const response = await apiClient.post<Vehicle>('/vehicles', data);
    return response.data!;
  }

  /**
   * Mettre à jour un véhicule
   */
  async update(id: string, data: UpdateVehicleRequest): Promise<Vehicle> {
    const response = await apiClient.patch<Vehicle>(`/vehicles/${id}`, data);
    return response.data!;
  }

  /**
   * Delete un véhicule
   */
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/vehicles/${id}`);
  }

  /**
   * Définir comme véhicule principal
   */
  async setPrimary(id: string): Promise<Vehicle> {
    const response = await apiClient.patch<Vehicle>(`/vehicles/${id}`, {
      isPrimary: true,
    });
    return response.data!;
  }
}

export const vehicleRepository = new VehicleRepository();
