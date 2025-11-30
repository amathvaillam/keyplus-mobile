// Shared types for KeyPlus application

// User roles enum
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  RESIDENCE_ADMIN = 'RESIDENCE_ADMIN',
  RESIDENT = 'RESIDENT',
  SECURITY = 'SECURITY',
  VISITOR = 'VISITOR',
  GUEST = 'GUEST'
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// Auth types
export interface LoginResponse {
  success?: boolean;  // Optional for backward compatibility
  token?: string;     // Optional - only present on success
  user?: User | AuthUser;  // Optional - only present on success
  expiresAt?: string;  // Optional for backward compatibility
  error?: string;  // For error responses
}

export interface User {
  id: string;
  email: string;
  firstName?: string;  // Optional for compatibility
  lastName?: string;   // Optional for compatibility
  name?: string;       // Alternative to firstName/lastName
  role: string;
  isActive?: boolean;  // Optional
  organizationId: string;
  createdAt?: string;  // Optional
  updatedAt?: string;  // Optional
}

// Alternative auth user format from backend
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  organizationId: string;
}

// Organization types
export interface Organization {
  id: string;
  name: string;
  address: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Resident types
export interface Resident {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  role: string;
  apartmentNumber?: string;
  isActive: boolean;
  organizationId: string;
  vehicleCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateResidentInput {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  role: string;
  apartmentNumber?: string;
  isActive: boolean;
  organizationId: string;
}

export interface UpdateResidentInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  role?: string;
  apartmentNumber?: string;
  isActive?: boolean;
}

// Vehicle types
export interface Vehicle {
  id: string;
  plateNumber: string;
  model: string;
  color: string;
  isPrimary: boolean;
  isActive: boolean;
  residentId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVehicleInput {
  plateNumber: string;
  model: string;
  color: string;
  isPrimary: boolean;
  isActive: boolean;
  residentId: string;
}

export interface UpdateVehicleInput {
  plateNumber?: string;
  model?: string;
  color?: string;
  isPrimary?: boolean;
  isActive?: boolean;
}

// Parking Spot types
export interface ParkingSpot {
  id: string;
  number: string;
  type: string;
  status: string;
  floor?: string;
  section?: string;
  description?: string;
  organizationId: string;
  currentSession?: ParkingSession;
  createdAt: string;
  updatedAt: string;
}

export interface CreateParkingSpotInput {
  number: string;
  type: string;
  status: string;
  floor?: string;
  section?: string;
  description?: string;
  organizationId: string;
}

export interface UpdateParkingSpotInput {
  number?: string;
  type?: string;
  status?: string;
  floor?: string;
  section?: string;
  description?: string;
}

// Parking Session types
export interface ParkingSession {
  id: string;
  spotId: string;
  vehiclePlate: string;
  userId?: string;
  startTime: string;
  endTime?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateParkingSessionInput {
  spotId: string;
  vehiclePlate: string;
  userId?: string;
}

// Visitor types
export interface Visitor {
  id: string;
  firstName: string;
  lastName: string;
  vehiclePlate: string;
  phoneNumber?: string;
  purpose: string;
  residentId: string;
  isActive: boolean;
  validFrom: string;
  validUntil: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVisitorInput {
  firstName: string;
  lastName: string;
  vehiclePlate: string;
  phoneNumber?: string;
  purpose: string;
  residentId: string;
  validFrom: string;
  validUntil: string;
}

export interface UpdateVisitorInput {
  firstName?: string;
  lastName?: string;
  vehiclePlate?: string;
  phoneNumber?: string;
  purpose?: string;
  validFrom?: string;
  validUntil?: string;
  isActive?: boolean;
}

// Dashboard types
export interface ParkingStatistics {
  totalSpots: number;
  availableSpots: number;
  occupiedSpots: number;
  reservedSpots: number;
  utilizationRate: number;
  peakHours: Array<{
    hour: number;
    occupancy: number;
  }>;
  recentActivity: Array<{
    id: number;
    type: string;
    message: string;
    timestamp: string;
  }>;
}