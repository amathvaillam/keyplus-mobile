// Authentication and Authorization Types

import { Resident, Organization } from './models';

// ==========================================
// JWT Token Types
// ==========================================

export interface TokenPayload {
  userId: string;
  organizationId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload extends TokenPayload {
  tokenFamily?: string;
}

// ==========================================
// Authentication Request/Response Types
// ==========================================

export interface LoginRequest {
  email: string;
  password: string;
  organizationSubdomain?: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  unitNumber: string;
  organizationId?: string;
  organizationSubdomain?: string;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  refreshToken?: string;
  user?: Omit<Resident, 'passwordHash'>;
  organization?: Organization;
  expiresIn?: number;
  // Error case fields
  error?: string;
  lockedUntil?: Date;
  // Alternative field names (for backward compatibility)
  expiresAt?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  success: boolean;
  token: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LogoutRequest {
  refreshToken?: string;
}

export interface LogoutResponse {
  success: boolean;
  message: string;
}

// ==========================================
// Password Management Types
// ==========================================

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
  organizationSubdomain?: string;
}

export interface PasswordResetToken {
  token: string;
  userId: string;
  expiresAt: Date;
  used: boolean;
}

// ==========================================
// Session Types
// ==========================================

export interface UserSession {
  id: string;
  userId: string;
  token: string;
  refreshToken?: string;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
  expiresAt: Date;
  lastActivity: Date;
  isActive: boolean;
}

export interface SessionInfo {
  user: Omit<Resident, 'passwordHash'>;
  organization: Organization;
  permissions: Permission[];
  sessionId: string;
  expiresAt: Date;
}

// ==========================================
// Permission and Role Types
// ==========================================

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description?: string;
}

export interface Role {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  permissions: Permission[];
  isSystem: boolean;
}

export interface UserPermissions {
  userId: string;
  role: string;
  permissions: string[];
  organizationId: string;
}

// ==========================================
// Authorization Types
// ==========================================

export interface AuthorizationContext {
  userId: string;
  organizationId: string;
  role: string;
  permissions: string[];
  requestId?: string;
}

export interface AccessControl {
  resource: string;
  actions: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
    list: boolean;
  };
}

export interface AuthorizationResult {
  allowed: boolean;
  reason?: string;
  requiredPermission?: string;
}

// ==========================================
// Multi-Factor Authentication Types
// ==========================================

export interface MFASetupRequest {
  type: 'TOTP' | 'SMS';
  phoneNumber?: string;
}

export interface MFASetupResponse {
  secret?: string;
  qrCode?: string;
  backupCodes?: string[];
}

export interface MFAVerifyRequest {
  code: string;
  type: 'TOTP' | 'SMS';
}

export interface MFAStatus {
  enabled: boolean;
  type?: 'TOTP' | 'SMS';
  phoneNumber?: string;
  backupCodesRemaining?: number;
}

// ==========================================
// OAuth Types
// ==========================================

export interface OAuthProvider {
  name: string;
  displayName: string;
  iconUrl?: string;
  authUrl: string;
}

export interface OAuthLoginRequest {
  provider: string;
  code: string;
  state: string;
  redirectUri: string;
}

export interface OAuthProfile {
  provider: string;
  providerId: string;
  email: string;
  name?: string;
  avatar?: string;
  raw?: any;
}

// ==========================================
// Security Types
// ==========================================

export interface SecurityAlert {
  id: string;
  userId: string;
  type: 'LOGIN_ATTEMPT' | 'PASSWORD_CHANGE' | 'SUSPICIOUS_ACTIVITY' | 'ACCOUNT_LOCKED';
  description: string;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
  resolved: boolean;
}

export interface LoginAttempt {
  id: string;
  email: string;
  ipAddress: string;
  userAgent: string;
  success: boolean;
  reason?: string;
  timestamp: Date;
}

export interface AccountLockInfo {
  isLocked: boolean;
  lockedAt?: Date;
  lockedUntil?: Date;
  failedAttempts: number;
  reason?: string;
}

// ==========================================
// API Key Types
// ==========================================

export interface ApiKey {
  id: string;
  name: string;
  key: string; // Only shown once when created
  keyHash: string; // Stored hash
  userId: string;
  organizationId: string;
  permissions: string[];
  expiresAt?: Date;
  lastUsedAt?: Date;
  createdAt: Date;
  isActive: boolean;
}

export interface CreateApiKeyRequest {
  name: string;
  permissions?: string[];
  expiresIn?: number; // Days
}

export interface CreateApiKeyResponse {
  apiKey: ApiKey;
  plainKey: string; // Only returned once
}

export interface ValidateApiKeyResponse {
  valid: boolean;
  apiKey?: Omit<ApiKey, 'key' | 'keyHash'>;
  error?: string;
}