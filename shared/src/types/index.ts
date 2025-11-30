// Main entry point for all shared types
// This file re-exports all types from individual modules for easy importing

// Export all model types
export * from './models';

// Export authentication types
export * from './auth';

// Export API types
export * from './api';
// Export dashboard types
export * from './dashboard';

// Export notification types
export * from './notifications';

// Export user management types
export * from './users';

// Export barrier types
export * from './barriers';

// Export analytics types
export * from './analytics';

// Export unit types
export * from './units';

// Re-export commonly used types for convenience
export type {
  // Core models
  Organization,
  Resident,
  Vehicle,
  ParkingSpot,
  ParkingSession,
  Visitor,
  AuditLog,

  // Models with relations
  OrganizationWithRelations,
  ResidentWithRelations,
  VehicleWithRelations,
  ParkingSpotWithRelations,
  ParkingSessionWithRelations,
  VisitorWithRelations,

  // Input types
  CreateOrganizationInput,
  CreateResidentInput,
  CreateVehicleInput,
  CreateParkingSpotInput,
  CreateParkingSessionInput,
  CreateVisitorInput,

  // Update types
  UpdateOrganizationInput,
  UpdateResidentInput,
  UpdateVehicleInput,
  UpdateParkingSpotInput,
  UpdateVisitorInput,

  // API types
  ApiResponse,
  PaginatedResponse,


  // Filter types
  ResidentFilters,
  VehicleFilters,
  ParkingSpotFilters,
  ParkingSessionFilters,
  VisitorFilters,

  // Statistics
  ParkingAvailability,
  ParkingStatistics,

  // Events
  ParkingUpdateEvent,
  VisitorArrivalEvent,
  SystemNotification
} from './models';

export type {
  // Authentication
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RefreshTokenRequest,
  RefreshTokenResponse,
  ChangePasswordRequest,
  ResetPasswordRequest,
  ForgotPasswordRequest,

  // Authorization
  Permission,
  Role,
  UserPermissions,
  AuthorizationContext,
  AccessControl,

  // Security
  MFAStatus,
  SecurityAlert,
  LoginAttempt,
  AccountLockInfo,

  // API Keys
  ApiKey,
  CreateApiKeyRequest,
  CreateApiKeyResponse
} from './auth';

export type {
  // API Requests
  ApiRequest,
  PaginationParams,
  PaginatedRequest,
  BatchRequest,
  SearchRequest,

  // API Responses
  BatchResponse,
  SearchResponse,
  HealthCheckResponse,
  RateLimitInfo,

  // File Operations
  FileUploadRequest,
  FileUploadResponse,
  MultiFileUploadRequest,
  MultiFileUploadResponse,

  // Real-time
  WebSocketMessage,
  WebSocketSubscription,
  WebSocketError,

  // Notifications
  NotificationRequest,
  NotificationResponse,

  // Analytics
  AnalyticsRequest,
  AnalyticsResponse,

  // Export
  ExportRequest,
  ExportResponse
} from './api';

// Export enums
export {
  ResidentRole,
  OrganizationStatus,
  ParkingSpotType,
  VisitorStatus,
  AuditAction
} from './models';
// Export new enums
export {
  BarrierType,
  BarrierStatus,
  BarrierAction
} from './barriers';

export {
  UnitType,
  UnitStatus
} from './units';

export {
  UserStatus
} from './users';
