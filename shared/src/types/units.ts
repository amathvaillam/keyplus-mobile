// Unit Management Types

// ==========================================
// Unit Enums
// ==========================================

export enum UnitType {
  APARTMENT = 'APARTMENT',
  OFFICE = 'OFFICE',
  STUDIO = 'STUDIO',
  COMMERCIAL = 'COMMERCIAL',
  PENTHOUSE = 'PENTHOUSE',
  TOWNHOUSE = 'TOWNHOUSE'
}

export enum UnitStatus {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
  RESERVED = 'RESERVED',
  MAINTENANCE = 'MAINTENANCE',
  RENOVATION = 'RENOVATION',
  DISCONTINUED = 'DISCONTINUED'
}

// ==========================================
// Core Unit Types
// ==========================================

export interface Unit {
  id: string;
  organizationId: string;
  number: string;
  type: UnitType | 'APARTMENT' | 'OFFICE' | 'STUDIO' | 'COMMERCIAL';
  floor?: number | null;
  section?: string | null;
  building?: string | null;
  size?: number | null; // Square meters/feet
  bedrooms?: number | null;
  bathrooms?: number | null;
  status: UnitStatus | 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE';
  description?: string | null;
  maxOccupants?: number;
  occupantCount?: number;
  rentAmount?: number | null;
  amenities?: string[];
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface UnitWithRelations extends Unit {
  organization?: {
    id: string;
    name: string;
    subdomain: string;
  };
  residents?: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
  }>;
  parkingSpots?: Array<{
    id: string;
    spot: {
      spotNumber: string;
      type: string;
      isOccupied: boolean;
    };
  }>;
}

// ==========================================
// Unit Request/Response Types
// ==========================================

export interface CreateUnitRequest {
  organizationId: string;
  number: string;
  type: UnitType | 'APARTMENT' | 'OFFICE' | 'STUDIO' | 'COMMERCIAL';
  floor?: number;
  section?: string;
  building?: string;
  size?: number;
  bedrooms?: number;
  bathrooms?: number;
  status?: UnitStatus | 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE';
  description?: string;
  maxOccupants?: number;
  rentAmount?: number;
  amenities?: string[];
}

export interface UpdateUnitRequest extends Partial<CreateUnitRequest> {
  // All fields from CreateUnitRequest are optional via Partial
}

export interface UnitResponse {
  success: boolean;
  unit?: Unit;
  message?: string;
  error?: string;
}

export interface UnitsListResponse {
  success: boolean;
  units: Unit[];
  total: number;
  page: number;
  pageSize?: number;
  limit?: number;
  totalPages: number;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ==========================================
// Unit Search and Filters
// ==========================================

export interface UnitSearchQuery {
  search?: string;
  floor?: number;
  building?: string;
  section?: string;
  type?: UnitType | string;
  status?: UnitStatus | string;
  hasResident?: boolean;
  minArea?: number;
  maxArea?: number;
  minRent?: number;
  maxRent?: number;
  bedrooms?: number;
  page?: number;
  pageSize?: number;
  limit?: number;
  sortBy?: 'number' | 'floor' | 'type' | 'status' | 'rentAmount';
  sortOrder?: 'asc' | 'desc';
}

export interface UnitsFilters {
  search?: string;
  type?: string;
  status?: string;
  floor?: number;
  section?: string;
  building?: string;
}

// ==========================================
// Unit Statistics Types
// ==========================================

export interface UnitStatistics {
  total: number;
  byStatus: Record<UnitStatus | string, number>;
  byType: Record<UnitType | string, number>;
  byFloor?: Record<number, number>;
  byBuilding?: Record<string, number>;
  occupancyRate: number;
  availabilityRate?: number;
  averageRent: number;
  totalArea: number;
  averageArea: number;
  totalRevenue?: number;
}

export interface UnitStats {
  total: number;
  byStatus: {
    available: number;
    occupied: number;
    maintenance: number;
    reserved: number;
  };
  byType: {
    apartment: number;
    office: number;
    studio: number;
    commercial: number;
  };
  occupancyRate: number;
}

// ==========================================
// Unit Analytics
// ==========================================

export interface UnitAnalytics {
  unitId: string;
  unitNumber: string;
  type: string;
  status: string;
  occupancyRate: number;
  averageStayDuration: number; // in days
  turnoverRate: number;
  maintenanceRequests: number;
  revenue?: number;
  expenses?: number;
  profitMargin?: number;
}

export interface UnitOccupancy {
  unitId: string;
  unitNumber: string;
  currentOccupants: number;
  maxOccupants: number;
  occupancyRate: number;
  lastOccupancyChange?: Date | string;
}

// ==========================================
// Unit Assignment Types
// ==========================================

export interface UnitAssignment {
  id: string;
  unitId: string;
  residentId: string;
  startDate: Date | string;
  endDate?: Date | string | null;
  isActive: boolean;
  isPrimary: boolean;
  monthlyRent?: number;
  securityDeposit?: number;
  leaseTerms?: string;
}

export interface CreateUnitAssignmentRequest {
  unitId: string;
  residentId: string;
  startDate: Date | string;
  endDate?: Date | string;
  monthlyRent?: number;
  securityDeposit?: number;
  leaseTerms?: string;
}

// ==========================================
// Unit Maintenance Types
// ==========================================

export interface UnitMaintenance {
  id: string;
  unitId: string;
  type: 'ROUTINE' | 'REPAIR' | 'INSPECTION' | 'EMERGENCY';
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  description: string;
  scheduledDate: Date | string;
  completedDate?: Date | string | null;
  assignedTo?: string;
  cost?: number;
  notes?: string;
}
