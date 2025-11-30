/**
 * Parking Types
 */

export interface ParkingSpot {
  id: string;
  spotNumber: string;
  type: ParkingSpotType;
  status: ParkingSpotStatus;
  isOccupied?: boolean;  // Raw data from backend
  organizationId: string;
  assignedToUserId?: string;
  assignedToUnit?: string;
  floor?: string;
  section?: string;
  createdAt: string;
  updatedAt: string;
}

export enum ParkingSpotType {
  RESIDENT = 'RESIDENT',
  VISITOR = 'VISITOR',
  RESERVED = 'RESERVED',
  HANDICAPPED = 'HANDICAPPED',
  ELECTRIC = 'ELECTRIC',
}

export enum ParkingSpotStatus {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
  RESERVED = 'RESERVED',
  MAINTENANCE = 'MAINTENANCE',
}

export interface ParkingSession {
  id: string;
  parkingSpotId: string;
  vehicleId: string;
  userId: string;
  startTime: string;
  endTime?: string;
  status: SessionStatus;
  createdAt: string;
  updatedAt: string;
  parkingSpot?: ParkingSpot;
}

export enum SessionStatus {
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface ParkingStats {
  totalSpots: number;
  availableSpots: number;
  occupiedSpots: number;
  reservedSpots: number;
  myActiveSession?: ParkingSession;
}
