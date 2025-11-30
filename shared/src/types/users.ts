// User Management Types

import { Vehicle, Organization } from './models';

// ==========================================
// User Base Types
// ==========================================

export interface User {
  id: string;
  organizationId: string;
  unitId?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  unitNumber?: string | null;
  role: 'SUPER_ADMIN' | 'RESIDENCE_ADMIN' | 'ADMIN' | 'SECURITY' | 'SUPERVISOR' | 'RESIDENT' | 'GUEST';
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING';
  avatar?: string | null;
  preferences?: any | null;
  emailVerified: boolean;
  emailVerifiedAt?: Date | string | null;
  lastLoginAt?: Date | string | null;
  lastLoginIp?: string | null;
  failedAttempts: number;
  lockedUntil?: Date | string | null;
  invitedBy?: string | null;
  approvedBy?: string | null;
  approvedAt?: Date | string | null;
  suspendedBy?: string | null;
  suspendedAt?: Date | string | null;
  suspendReason?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  organization?: {
    id: string;
    name: string;
    code: string;
  };
  unit?: {
    id: string;
    number: string;
    type: string;
    floor?: number;
    section?: string;
  };
  vehicles?: any[];
  permissions?: any[];
}

export interface UserPublic extends Omit<User, 'passwordHash'> {
  // Public user information without sensitive data
}

export interface UserWithRelations extends User {
  organization?: Organization;
  vehicles?: Vehicle[];
}

// ==========================================
// User Preferences
// ==========================================

export interface UserPreferences {
  userId: string;
  language: 'en' | 'fr' | 'es';
  timezone: string;
  theme: 'light' | 'dark' | 'auto';
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
    inApp: boolean;
  };
  dashboard: {
    defaultView: 'grid' | 'list' | 'map';
    widgetLayout?: any;
  };
  privacy: {
    showProfile: boolean;
    showVehicles: boolean;
    showActivity: boolean;
  };
}

// ==========================================
// User Vehicle Types
// ==========================================

export interface UserVehicle extends Vehicle {
  isDefault?: boolean;
  addedAt?: Date | string;
}

export interface UserWithVehicles extends User {
  vehicles: UserVehicle[];
  primaryVehicle?: UserVehicle | null;
}

// ==========================================
// User Permissions
// ==========================================

export interface UserPermission {
  userId: string;
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'manage';
  granted: boolean;
  grantedBy?: string;
  grantedAt?: Date | string;
}

export interface UserPermissions {
  userId: string;
  role: string;
  permissions: string[];
  organizationId: string;
  customPermissions?: UserPermission[];
}

export interface UserAccessControl {
  canManageUsers: boolean;
  canManageVehicles: boolean;
  canManageParking: boolean;
  canManageVisitors: boolean;
  canViewReports: boolean;
  canManageSettings: boolean;
  canAccessSecurity: boolean;
}

// ==========================================
// User Activity
// ==========================================

export interface UserActivityLog {
  id: string;
  userId: string;
  organizationId: string;
  action: string;
  entity?: string;
  entityId?: string;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date | string;
}

export interface UserActivity {
  user: UserPublic;
  lastActive: Date | string;
  actionsToday: number;
  recentActions: UserActivityLog[];
}

// ==========================================
// User Request/Response Types
// ==========================================

export interface CreateUserRequest {
  organizationId: string;
  name: string;
  email: string;
  password?: string;
  phone?: string;
  role: 'ADMIN' | 'MANAGER' | 'RESIDENT' | 'SECURITY' | 'GUEST';
  unitNumber?: string;
  isActive?: boolean;
  sendInvitation?: boolean;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  phone?: string | null;
  role?: 'ADMIN' | 'MANAGER' | 'RESIDENT' | 'SECURITY' | 'GUEST';
  unitNumber?: string | null;
  isActive?: boolean;
}

export interface UserSearchQuery {
  query?: string;
  organizationId?: string;
  role?: string;
  isActive?: boolean;
  unitNumber?: string;
  hasVehicles?: boolean;
  page?: number;
  pageSize?: number;
  sortBy?: 'name' | 'email' | 'createdAt' | 'lastLoginAt';
  sortOrder?: 'asc' | 'desc';
}

export interface UserResponse {
  success: boolean;
  user?: UserPublic;
  message?: string;
  error?: string;
}

export interface UsersListResponse {
  success: boolean;
  users: UserPublic[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UserActivityResponse {
  success: boolean;
  activities: UserActivityLog[];
  total: number;
  page: number;
  pageSize: number;
}

// ==========================================
// User Statistics
// ==========================================

export interface UserStatistics {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  byRole: Record<string, number>;
  recentLogins: number;
  newUsersThisMonth: number;
  averageActivityScore: number;
}

export interface UserEngagement {
  userId: string;
  loginCount: number;
  lastLoginAt: Date | string | null;
  actionsCount: number;
  averageSessionDuration: number; // in minutes
  favoriteFeatures: string[];
  engagementScore: number; // 0-100
}

// ==========================================
// User Status Types
// ==========================================

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING',
  LOCKED = 'LOCKED'
}

export interface UserStatusInfo {
  status: UserStatus;
  reason?: string;
  changedAt?: Date | string;
  changedBy?: string;
  notes?: string;
}

// ==========================================
// User Invitation Types
// ==========================================

export interface UserInvitation {
  id: string;
  organizationId: string;
  email: string;
  role: 'ADMIN' | 'MANAGER' | 'RESIDENT' | 'SECURITY' | 'GUEST';
  token: string;
  expiresAt: Date | string;
  invitedBy: string;
  acceptedAt?: Date | string | null;
  status: 'pending' | 'accepted' | 'expired' | 'cancelled';
  createdAt: Date | string;
}

export interface CreateInvitationRequest {
  email: string;
  role: 'ADMIN' | 'MANAGER' | 'RESIDENT' | 'SECURITY' | 'GUEST';
  unitNumber?: string;
  expiresInDays?: number;
}

export interface AcceptInvitationRequest {
  token: string;
  name: string;
  password: string;
  phone?: string;
}
