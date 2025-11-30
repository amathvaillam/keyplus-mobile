// Auto-generated TypeScript types from Prisma schema
// These types are shared between frontend and backend

// ==========================================
// Enums and Constants
// ==========================================

export enum ResidentRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  RESIDENT = 'RESIDENT',
  SECURITY = 'SECURITY'
}

export enum OrganizationStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED'
}

export enum ParkingSpotType {
  RESIDENT = 'RESIDENT',
  VISITOR = 'VISITOR',
  HANDICAP = 'HANDICAP',
  RESERVED = 'RESERVED',
  COMPACT = 'COMPACT',
  STANDARD = 'STANDARD'
}

export enum VisitorStatus {
  PENDING = 'PENDING',
  ARRIVED = 'ARRIVED',
  DEPARTED = 'DEPARTED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED'
}

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  ACCESS = 'ACCESS'
}

// ==========================================
// Base Model Types (matching Prisma schema)
// ==========================================

export interface Organization {
  id: string;
  name: string;
  subdomain: string | null;
  code: string;
  address: string;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  postalCode?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  type: string;
  totalUnits?: number;
  maxResidents: number;
  status: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  // Optional UI fields
  availableUnits?: number;
}

export interface Resident {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  phone: string | null;
  unitNumber: string;
  passwordHash: string;
  role: string;
  isActive: boolean;
  lastLoginAt: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Vehicle {
  id: string;
  userId?: string;          // Also called residentId in some places
  residentId?: string;      // Legacy field name
  plateNumber: string;
  make: string;
  model: string;
  year?: number | null;
  color: string;
  isElectric?: boolean;
  isPrimary: boolean;
  isActive: boolean;
  // Extended fields for some contexts
  userName?: string;
  userUnit?: string;
  deletedAt?: Date | string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface ParkingSpot {
  id: string;
  organizationId: string;
  spotNumber: string;
  type: string;
  isOccupied: boolean;
  isAvailable: boolean;
  level: number;
  section: string | null;
  lastOccupied: Date | string | null;
  // Optional extended fields for UI representations
  number?: string;        // Alias for spotNumber
  status?: string;        // Computed status field
  zone?: string;          // Alias for section
  occupiedBy?: string | null;  // Current occupant info
}

export interface ParkingSession {
  id: string;
  vehicleId: string;
  spotId: string;
  entryTime: Date | string;
  exitTime: Date | string | null;
  isActive: boolean;
  // Optional extended fields for UI
  userId?: string;
  vehiclePlate?: string;
  licensePlate?: string;
  startTime?: string;     // Alias for entryTime
  endTime?: string;       // Alias for exitTime
  status?: string;
  cost?: number;
  paymentStatus?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface Visitor {
  id: string;
  invitedBy: string;
  name: string;
  plateNumber: string | null;
  phone?: string | null;
  notes?: string | null;
  accessCode: string;
  expectedArrival: Date | string;
  expectedDuration?: number;
  actualArrival: Date | string | null;
  actualDeparture: Date | string | null;
  status: string;
  // Extended fields for UI
  invitedByUser?: {
    name: string;
    unitNumber: string | null;
    email?: string;
  };
}

export interface AuditLog {
  id: string;
  organizationId: string;
  entityType: string;
  entityId: string;
  action: string;
  userId: string | null;
  changes: string | null | any;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date | string;
  // Extended fields for UI
  organization?: {
    name: string;
  };
  parsedChanges?: any;
}

// ==========================================
// Types with Relationships (for API responses)
// ==========================================

export interface OrganizationWithRelations extends Organization {
  residents?: Resident[];
  parkingSpots?: ParkingSpot[];
  auditLogs?: AuditLog[];
}

export interface ResidentWithRelations extends Resident {
  organization?: Organization;
  vehicles?: Vehicle[];
  visitors?: Visitor[];
}

export interface VehicleWithRelations extends Vehicle {
  resident?: Resident;
  parkingSessions?: ParkingSession[];
}

export interface ParkingSpotWithRelations extends ParkingSpot {
  organization?: Organization;
  parkingSessions?: ParkingSession[];
  currentSession?: ParkingSession | null;
}

export interface ParkingSessionWithRelations extends ParkingSession {
  vehicle?: Vehicle;
  spot?: ParkingSpot;
}

export interface VisitorWithRelations extends Visitor {
  resident?: Resident;
}

export interface AuditLogWithRelations extends AuditLog {
  organization?: Organization;
}

// ==========================================
// Input Types (for creating/updating entities)
// ==========================================

export interface CreateOrganizationInput {
  name: string;
  subdomain: string;
  maxResidents?: number;
  status?: string;
}

export interface UpdateOrganizationInput {
  name?: string;
  subdomain?: string;
  maxResidents?: number;
  status?: string;
}

export interface CreateResidentInput {
  organizationId: string;
  name: string;
  email: string;
  phone?: string;
  unitNumber: string;
  password: string; // Note: This is password, not passwordHash
  role?: string;
  isActive?: boolean;
}

export interface UpdateResidentInput {
  name?: string;
  email?: string;
  phone?: string | null;
  unitNumber?: string;
  password?: string;
  role?: string;
  isActive?: boolean;
}

export interface CreateVehicleInput {
  residentId: string;
  plateNumber: string;
  model: string;
  color: string;
  isPrimary?: boolean;
  isActive?: boolean;
}

export interface UpdateVehicleInput {
  plateNumber?: string;
  model?: string;
  color?: string;
  isPrimary?: boolean;
  isActive?: boolean;
}

export interface CreateParkingSpotInput {
  organizationId: string;
  spotNumber: string;
  type: string;
  level?: number;
  section?: string;
  isAvailable?: boolean;
}

export interface UpdateParkingSpotInput {
  spotNumber?: string;
  type?: string;
  isAvailable?: boolean;
  level?: number;
  section?: string | null;
}

export interface CreateParkingSessionInput {
  vehicleId: string;
  spotId: string;
  entryTime?: Date | string;
}

export interface EndParkingSessionInput {
  exitTime?: Date | string;
}

export interface CreateVisitorInput {
  invitedBy: string;
  name: string;
  plateNumber: string;
  expectedArrival: Date | string;
}

export interface UpdateVisitorInput {
  name?: string;
  plateNumber?: string;
  expectedArrival?: Date | string;
  status?: string;
}

export interface CreateAuditLogInput {
  organizationId: string;
  entityType: string;
  entityId: string;
  action: string;
  userId?: string;
  changes?: string;
  ipAddress?: string;
  userAgent?: string;
}

// ==========================================
// API Response Types
// ==========================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp?: string;
}

export interface PaginatedResponse<T = any> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// LoginResponse is now in auth.ts to avoid duplication


export interface ParkingAvailability {
  total: number;
  available: number;
  occupied: number;
  reserved: number;
  byType: Record<string, {
    total: number;
    available: number;
    occupied: number;
  }>;
  byLevel: Record<number, {
    total: number;
    available: number;
    occupied: number;
  }>;
}

export interface ParkingStatistics {
  totalSpots: number;
  occupiedSpots: number;
  availableSpots: number;
  occupancyRate: number;
  activeSessions: number;
  todaySessions: number;
  averageDuration: number; // in minutes
  peakHours: Array<{
    hour: number;
    occupancy: number;
  }>;
}

// ==========================================
// Query Filter Types
// ==========================================

export interface ResidentFilters {
  organizationId?: string;
  role?: string;
  isActive?: boolean;
  unitNumber?: string;
  search?: string; // For name or email search
}

export interface VehicleFilters {
  residentId?: string;
  isActive?: boolean;
  isPrimary?: boolean;
  plateNumber?: string;
}

export interface ParkingSpotFilters {
  organizationId?: string;
  type?: string;
  isOccupied?: boolean;
  isAvailable?: boolean;
  level?: number;
  section?: string;
}

export interface ParkingSessionFilters {
  vehicleId?: string;
  spotId?: string;
  isActive?: boolean;
  dateFrom?: Date | string;
  dateTo?: Date | string;
}

export interface VisitorFilters {
  invitedBy?: string;
  status?: string;
  dateFrom?: Date | string;
  dateTo?: Date | string;
  accessCode?: string;
}

export interface AuditLogFilters {
  organizationId?: string;
  entityType?: string;
  entityId?: string;
  action?: string;
  userId?: string;
  dateFrom?: Date | string;
  dateTo?: Date | string;
}

// ==========================================
// Utility Types
// ==========================================

export type WithoutTimestamps<T> = Omit<T, 'createdAt' | 'updatedAt'>;
export type WithoutId<T> = Omit<T, 'id'>;
export type WithoutPassword<T> = Omit<T, 'passwordHash'>;

export type ResidentPublic = WithoutPassword<Resident>;
export type ResidentWithVehicles = ResidentPublic & {
  vehicles: Vehicle[];
};

export type ParkingSpotWithCurrentVehicle = ParkingSpot & {
  currentVehicle?: Vehicle | null;
  currentResident?: ResidentPublic | null;
};

// ==========================================
// WebSocket Event Types
// ==========================================

export interface ParkingUpdateEvent {
  type: 'ENTRY' | 'EXIT' | 'UPDATE';
  spotId: string;
  vehicleId?: string;
  timestamp: string;
}

export interface VisitorArrivalEvent {
  visitorId: string;
  residentId: string;
  timestamp: string;
}

export interface SystemNotification {
  id: string;
  type: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
  title: string;
  message: string;
  timestamp: string;
  userId?: string;
  organizationId?: string;
}