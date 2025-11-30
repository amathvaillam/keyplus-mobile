// Dashboard and Statistics Types

import { Vehicle, ParkingSpot } from './models';

// ==========================================
// Dashboard Statistics
// ==========================================

export interface DashboardStats {
  // Parking stats (optional - not all dashboards track parking)
  totalSpots?: number;
  occupiedSpots?: number;
  availableSpots?: number;
  reservedSpots?: number;
  activeUsers?: number;
  utilizationRate?: number;

  // Supervisor-specific stats
  activeSecurityAgents?: number;
  pendingEmergencies?: number;
  openMaintenanceTickets?: number;
  availableTechnicians?: number;
  operationalBarriers?: number;
  failedBarriers?: number;
  totalBarriers?: number;
}

// ==========================================
// Dashboard User Types
// ==========================================

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'RESIDENT' | 'SECURITY' | 'GUEST' | 'MANAGER';
  unitNumber?: string;
  lastActive?: Date | string;
}

export interface DashboardUserWithVehicles extends DashboardUser {
  vehicles: Vehicle[];
  parkingSpots?: ParkingSpot[];
}

// ==========================================
// Real-time Dashboard Events
// ==========================================

export interface RealtimeEvent {
  type: 'parking_update' | 'visitor_arrival' | 'barrier_status' | 'emergency_alert' | 'maintenance_update';
  timestamp: string;
  data: any;
  organizationId?: string;
}

export interface ParkingUpdateEvent extends RealtimeEvent {
  type: 'parking_update';
  data: {
    spotId: string;
    spotNumber: string;
    isOccupied: boolean;
    vehicleId?: string;
    plateNumber?: string;
  };
}

export interface VisitorArrivalEvent extends RealtimeEvent {
  type: 'visitor_arrival';
  data: {
    visitorId: string;
    visitorName: string;
    residentId: string;
    residentName: string;
    plateNumber: string;
    arrivalTime: string;
  };
}

export interface BarrierStatusEvent extends RealtimeEvent {
  type: 'barrier_status';
  data: {
    barrierId: string;
    barrierName: string;
    status: 'operational' | 'failed' | 'maintenance';
    message?: string;
  };
}

// ==========================================
// Dashboard Query Filters
// ==========================================

export interface DashboardFilters {
  organizationId?: string;
  dateFrom?: Date | string;
  dateTo?: Date | string;
  includeInactive?: boolean;
}

export interface DashboardTimeRange {
  period: 'today' | 'week' | 'month' | 'year' | 'custom';
  customFrom?: Date | string;
  customTo?: Date | string;
}

// ==========================================
// Dashboard Activity Types
// ==========================================

export interface DashboardActivity {
  id: string;
  type: 'parking' | 'visitor' | 'maintenance' | 'security' | 'system';
  action: string;
  description: string;
  userId?: string;
  userName?: string;
  timestamp: Date | string;
  metadata?: Record<string, any>;
}

export interface DashboardActivityFeed {
  activities: DashboardActivity[];
  total: number;
  hasMore: boolean;
}
