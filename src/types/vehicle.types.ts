/**
 * Vehicle Types
 */

export interface Vehicle {
  id: string;
  userId: string;
  make: string;
  model: string;
  year?: number;
  color?: string;
  plateNumber: string;
  type: VehicleType;
  isPrimary: boolean;
  photos?: string[];
  createdAt: string;
  updatedAt: string;
}

export enum VehicleType {
  CAR = 'CAR',
  MOTORCYCLE = 'MOTORCYCLE',
  SUV = 'SUV',
  TRUCK = 'TRUCK',
  VAN = 'VAN',
}

export interface CreateVehicleRequest {
  make: string;
  model: string;
  year?: number;
  color?: string;
  plateNumber: string;
  type: VehicleType;
  isPrimary?: boolean;
  photos?: string[];
}

export interface UpdateVehicleRequest extends Partial<CreateVehicleRequest> {}
