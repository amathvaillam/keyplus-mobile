// Barrier Management Types

// ==========================================
// Barrier Enums
// ==========================================

export enum BarrierType {
  ENTRY = 'ENTRY',
  EXIT = 'EXIT',
  BIDIRECTIONAL = 'BIDIRECTIONAL',
  BOTH = 'BOTH'
}

export enum BarrierStatus {
  OPERATIONAL = 'OPERATIONAL',
  MAINTENANCE = 'MAINTENANCE',
  OUT_OF_SERVICE = 'OUT_OF_SERVICE',
  ERROR = 'ERROR',
  OFFLINE = 'OFFLINE'
}

export enum BarrierAction {
  OPEN = 'OPEN',
  CLOSE = 'CLOSE',
  OVERRIDE = 'OVERRIDE',
  ERROR = 'ERROR',
  MANUAL_OVERRIDE = 'MANUAL_OVERRIDE',
  AUTO_OPEN = 'AUTO_OPEN',
  AUTO_CLOSE = 'AUTO_CLOSE'
}

// ==========================================
// Core Barrier Types
// ==========================================

export interface Barrier {
  id: string;
  organizationId: string;
  name: string;
  code: string;
  type: BarrierType | 'ENTRY' | 'EXIT' | 'BIDIRECTIONAL' | 'BOTH';
  location: string;
  status: BarrierStatus | 'OPERATIONAL' | 'MAINTENANCE' | 'OUT_OF_SERVICE' | 'ERROR' | 'OFFLINE';
  isOpen: boolean;
  lastOpenedAt?: Date | string | null;
  lastClosedAt?: Date | string | null;
  lastOpenedBy?: string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  assignedAgents?: number;
}

export interface BarrierWithRelations extends Barrier {
  organization?: {
    id: string;
    name: string;
    subdomain: string;
  };
  assignments?: BarrierAssignment[];
  logs?: BarrierLog[];
}

// ==========================================
// Barrier Assignment Types
// ==========================================

export interface BarrierAssignment {
  id: string;
  barrierId: string;
  userId: string;
  userName?: string;
  assignedAt: Date | string;
  assignedBy: string;
  isActive: boolean;
}

export interface AgentAssignment {
  userId: string;
  userName: string;
  email: string;
  role?: string;
}

// ==========================================
// Barrier Log Types
// ==========================================

export interface BarrierLog {
  id: string;
  barrierId: string;
  barrierName: string;
  action: BarrierAction | 'OPEN' | 'CLOSE' | 'OVERRIDE' | 'ERROR' | 'MANUAL_OVERRIDE' | 'AUTO_OPEN' | 'AUTO_CLOSE';
  triggeredBy: string;
  userName?: string;
  vehiclePlate?: string;
  reason?: string;
  success: boolean;
  errorMessage?: string;
  timestamp: Date | string;
  metadata?: Record<string, any>;
}

export interface BarrierActivity extends BarrierLog {
  barrierCode?: string;
  barrierLocation?: string;
}

// ==========================================
// Barrier Statistics Types
// ==========================================

export interface BarrierStats {
  totalActivations: number;
  successRate: number;
  byAction: Record<string, number>;
  openCount?: number;
  closeCount?: number;
  errorCount?: number;
  averageResponseTime?: number; // in milliseconds
}

export interface BarrierAnalytics {
  barrierId: string;
  barrierName: string;
  stats: BarrierStats;
  uptime: number; // percentage
  lastMaintenance?: Date | string;
  nextMaintenance?: Date | string;
}

// ==========================================
// Barrier Request/Response Types
// ==========================================

export interface CreateBarrierRequest {
  organizationId: string;
  name: string;
  code: string;
  type: BarrierType | 'ENTRY' | 'EXIT' | 'BIDIRECTIONAL';
  location: string;
  status?: BarrierStatus | 'OPERATIONAL' | 'MAINTENANCE';
}

export interface UpdateBarrierRequest {
  name?: string;
  code?: string;
  type?: BarrierType | 'ENTRY' | 'EXIT' | 'BIDIRECTIONAL';
  location?: string;
  status?: BarrierStatus | 'OPERATIONAL' | 'MAINTENANCE' | 'OUT_OF_SERVICE';
}

export interface ControlBarrierRequest {
  action: 'OPEN' | 'CLOSE' | 'OVERRIDE';
  reason?: string;
  vehiclePlate?: string;
  duration?: number; // Duration in seconds for temporary open
}

export interface ControlBarrierResponse {
  success: boolean;
  barrierId: string;
  action: string;
  isOpen: boolean;
  message?: string;
  error?: string;
}

// ==========================================
// Barrier Filters
// ==========================================

export interface BarrierFilters {
  organizationId?: string;
  type?: BarrierType | 'ENTRY' | 'EXIT' | 'BIDIRECTIONAL' | 'ALL';
  status?: BarrierStatus | 'OPERATIONAL' | 'MAINTENANCE' | 'OUT_OF_SERVICE' | 'ALL';
  state?: 'OPEN' | 'CLOSED' | 'ALL';
  searchTerm?: string;
  location?: string;
  isOpen?: boolean;
}

export interface BarrierLogFilters {
  barrierId?: string;
  action?: BarrierAction;
  triggeredBy?: string;
  success?: boolean;
  dateFrom?: Date | string;
  dateTo?: Date | string;
}

// ==========================================
// Barrier Camera Types
// ==========================================

export interface BarrierCamera {
  id: string;
  barrierId: string;
  name: string;
  streamUrl: string;
  snapshotUrl?: string;
  position: 'entry' | 'exit' | 'overview';
  isActive: boolean;
  resolution?: string;
  fps?: number;
}

export interface CameraFeed {
  cameraId: string;
  streamUrl: string;
  isLive: boolean;
  lastFrame?: string; // Base64 encoded image
  timestamp?: Date | string;
}
