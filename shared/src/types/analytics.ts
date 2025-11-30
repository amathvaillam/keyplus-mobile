// Analytics and Reporting Types

import { ParkingSpot } from './models';

// ==========================================
// Heat Map Types
// ==========================================

export interface HeatMapSpot {
  id: string;
  spotNumber: string;
  level: number;
  section: string | null;
  row?: number;
  col?: number;
  x?: number;
  y?: number;
  occupancy: number; // 0-100 percentage
  isOccupied: boolean;
  isAvailable: boolean;
  averageDuration?: number; // in minutes
  peakTime?: boolean;
  recommendation?: string;
}

export interface HeatMapZone {
  id: string;
  name: string;
  level?: number;
  section?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  visible?: boolean;
  spotCount: number;
  availableCount: number;
  available: number;
  total: number;
  occupancyRate: number; // 0-100 percentage
  color?: string;
}

export interface HeatMapStatistics {
  total: number;
  totalSpots?: number;
  available: number;
  availableSpots?: number;
  occupied: number;
  occupiedSpots?: number;
  reserved?: number;
  reservedSpots?: number;
  occupancyRate: number;
  utilizationRate?: number;
  averageOccupancy?: number;
  peakOccupancy?: number;
  trends?: {
    hourly?: Array<{ hour: number; occupancy: number }>;
    daily?: Array<{ day: string; occupancy: number }>;
    weekly?: Array<{ week: string; occupancy: number }>;
  };
}

export interface HeatMapData {
  residenceId?: string;
  organizationId?: string;
  timestamp?: Date | string;
  lastUpdated?: string;
  spots: HeatMapSpot[] | ParkingSpot[];
  zones: HeatMapZone[];
  statistics: HeatMapStatistics;
  dimensions?: {
    width: number;
    height: number;
    scale?: number;
    levels?: number;
  };
}

// ==========================================
// Analytics Query Types
// ==========================================

export interface AnalyticsQuery {
  organizationId?: string;
  dateFrom: Date | string;
  dateTo: Date | string;
  granularity?: 'hour' | 'day' | 'week' | 'month';
  metrics?: string[];
  dimensions?: string[];
  filters?: Record<string, any>;
}

export interface AnalyticsTimeRange {
  period: 'today' | 'week' | 'month' | 'year' | 'custom';
  customFrom?: Date | string;
  customTo?: Date | string;
}

// ==========================================
// Parking Analytics Types
// ==========================================

export interface ParkingAnalytics {
  organizationId: string;
  period: AnalyticsTimeRange;
  totalSpots: number;
  averageOccupancy: number;
  peakOccupancy: number;
  averageDuration: number; // in minutes
  totalSessions: number;
  uniqueVehicles: number;
  revenue?: number;
  byType: Record<string, {
    total: number;
    occupied: number;
    available: number;
    occupancyRate: number;
  }>;
  byLevel?: Record<number, {
    total: number;
    occupied: number;
    available: number;
    occupancyRate: number;
  }>;
  bySection?: Record<string, {
    total: number;
    occupied: number;
    available: number;
    occupancyRate: number;
  }>;
  timeline: Array<{
    timestamp: Date | string;
    occupied: number;
    available: number;
    occupancyRate: number;
  }>;
  peakHours: Array<{
    hour: number;
    dayOfWeek?: number;
    occupancy: number;
    sessions: number;
  }>;
  recommendations?: string[];
}

// ==========================================
// Occupancy Analytics
// ==========================================

export interface OccupancyAnalysis {
  zone: string;
  level?: number;
  section?: string;
  currentOccupancy: number;
  averageOccupancy: number;
  peakOccupancy: number;
  minOccupancy: number;
  variance: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  forecast?: number;
}

export interface OccupancyForecast {
  timestamp: Date | string;
  predicted: number;
  confidence: number; // 0-100 percentage
  lower: number; // Lower bound of prediction interval
  upper: number; // Upper bound of prediction interval
}

// ==========================================
// Visitor Analytics
// ==========================================

export interface VisitorAnalytics {
  organizationId: string;
  period: AnalyticsTimeRange;
  totalVisitors: number;
  activeVisitors: number;
  averageStayDuration: number; // in minutes
  byStatus: Record<string, number>;
  timeline: Array<{
    timestamp: Date | string;
    arrivals: number;
    departures: number;
    active: number;
  }>;
  topHosts: Array<{
    residentId: string;
    residentName: string;
    visitorCount: number;
  }>;
  peakTimes: Array<{
    hour: number;
    dayOfWeek?: number;
    visitorCount: number;
  }>;
}

// ==========================================
// Revenue Analytics
// ==========================================

export interface RevenueAnalytics {
  organizationId: string;
  period: AnalyticsTimeRange;
  totalRevenue: number;
  projectedRevenue: number;
  averageRevenuePerSpot: number;
  averageRevenuePerSession: number;
  byType: Record<string, {
    revenue: number;
    sessions: number;
    averagePerSession: number;
  }>;
  timeline: Array<{
    timestamp: Date | string;
    revenue: number;
    sessions: number;
  }>;
  topPerformers: Array<{
    spotId: string;
    spotNumber: string;
    revenue: number;
    sessions: number;
    utilization: number;
  }>;
}

// ==========================================
// Utilization Analytics
// ==========================================

export interface UtilizationMetrics {
  organizationId: string;
  period: AnalyticsTimeRange;
  overallUtilization: number; // 0-100 percentage
  targetUtilization: number;
  utilizationGap: number;
  byZone: Array<{
    zone: string;
    utilization: number;
    capacity: number;
    turnover: number;
  }>;
  underutilized: Array<{
    spotId: string;
    spotNumber: string;
    utilization: number;
    reason?: string;
  }>;
  overutilized: Array<{
    spotId: string;
    spotNumber: string;
    utilization: number;
    waitTime?: number;
  }>;
  recommendations: string[];
}

// ==========================================
// Report Types
// ==========================================

export interface AnalyticsReport {
  id: string;
  organizationId: string;
  name: string;
  type: 'parking' | 'visitor' | 'revenue' | 'utilization' | 'custom';
  period: AnalyticsTimeRange;
  data: any;
  generatedAt: Date | string;
  generatedBy: string;
  format: 'PDF' | 'EXCEL' | 'CSV' | 'JSON';
  downloadUrl?: string;
  expiresAt?: Date | string;
}

export interface CreateReportRequest {
  name: string;
  type: 'parking' | 'visitor' | 'revenue' | 'utilization' | 'custom';
  period: AnalyticsTimeRange;
  format: 'PDF' | 'EXCEL' | 'CSV' | 'JSON';
  includeCharts?: boolean;
  emailTo?: string[];
  schedule?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    time: string; // HH:mm format
    dayOfWeek?: number; // 0-6 for weekly
    dayOfMonth?: number; // 1-31 for monthly
  };
}

// ==========================================
// KPI Metrics
// ==========================================

export interface KPIMetrics {
  organizationId: string;
  period: AnalyticsTimeRange;
  occupancyRate: {
    current: number;
    target: number;
    change: number;
    trend: 'up' | 'down' | 'stable';
  };
  utilization: {
    current: number;
    target: number;
    change: number;
    trend: 'up' | 'down' | 'stable';
  };
  revenue: {
    current: number;
    target: number;
    change: number;
    trend: 'up' | 'down' | 'stable';
  };
  satisfaction: {
    score: number;
    target: number;
    change: number;
    trend: 'up' | 'down' | 'stable';
  };
  availability: {
    current: number;
    target: number;
    change: number;
    trend: 'up' | 'down' | 'stable';
  };
}
