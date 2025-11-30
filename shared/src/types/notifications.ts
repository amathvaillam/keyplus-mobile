// Notification Types

// ==========================================
// Core Notification Types
// ==========================================

export interface Notification {
  id: string;
  userId: string;
  organizationId?: string;
  type: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  category: 'VISITOR' | 'PARKING' | 'MAINTENANCE' | 'SECURITY' | 'SYSTEM' | 'GENERAL';
  title: string;
  message: string;
  data?: any;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  status: 'pending' | 'sent' | 'delivered' | 'failed' | 'read';
  readAt?: Date | string | null;
  sentAt?: Date | string | null;
  createdAt: Date | string;
  expiresAt?: Date | string | null;
}

// ==========================================
// Notification Request/Response Types
// ==========================================

export interface CreateNotificationData {
  userId?: string;
  userIds?: string[];
  organizationId?: string;
  type: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  category?: 'VISITOR' | 'PARKING' | 'MAINTENANCE' | 'SECURITY' | 'SYSTEM' | 'GENERAL' | 'BARRIER';
  title: string;
  message: string;
  data?: any;
  metadata?: Record<string, any>;
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  schedule?: Date | string;
  actionUrl?: string;
  saveToDatabase?: boolean;
}

export interface UpdateNotificationData {
  status?: 'pending' | 'sent' | 'delivered' | 'failed' | 'read';
  readAt?: Date | string;
}

export interface SendNotificationRequest extends CreateNotificationData {
  immediate?: boolean;
}

export interface SendNotificationResponse {
  success: boolean;
  notificationId?: string;
  notificationIds?: string[];
  message?: string;
  error?: string;
}

// ==========================================
// Notification Filters and Queries
// ==========================================

export interface NotificationFilters {
  userId?: string;
  organizationId?: string;
  type?: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  category?: 'VISITOR' | 'PARKING' | 'MAINTENANCE' | 'SECURITY' | 'SYSTEM' | 'GENERAL' | 'BARRIER';
  status?: 'pending' | 'sent' | 'delivered' | 'failed' | 'read';
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  isRead?: boolean;
  dateFrom?: Date | string;
  dateTo?: Date | string;
}

export interface NotificationQueryParams extends NotificationFilters {
  page?: number;
  pageSize?: number;
  sortBy?: 'createdAt' | 'priority' | 'status';
  sortOrder?: 'asc' | 'desc';
}

// ==========================================
// Notification Settings
// ==========================================

export interface NotificationPreferences {
  userId: string;
  emailEnabled: boolean;
  smsEnabled: boolean;
  pushEnabled: boolean;
  inAppEnabled: boolean;
  categories: {
    visitor: boolean;
    parking: boolean;
    maintenance: boolean;
    security: boolean;
    system: boolean;
    general: boolean;
  };
  quietHours?: {
    enabled: boolean;
    startTime: string; // HH:mm format
    endTime: string;   // HH:mm format
  };
  frequency?: {
    immediate: boolean;
    digest: boolean;
    digestFrequency?: 'hourly' | 'daily' | 'weekly';
  };
}

export interface OrganizationNotificationSettings {
  organizationId: string;
  defaultChannels: Array<'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP'>;
  enabledCategories: Array<'VISITOR' | 'PARKING' | 'MAINTENANCE' | 'SECURITY' | 'SYSTEM' | 'GENERAL'>;
  emailSettings?: {
    fromEmail: string;
    fromName: string;
    replyTo?: string;
  };
  smsSettings?: {
    provider: string;
    fromNumber?: string;
  };
  pushSettings?: {
    provider: string;
    vapidPublicKey?: string;
  };
}

// ==========================================
// Notification Templates
// ==========================================

export interface NotificationTemplate {
  id: string;
  organizationId?: string;
  name: string;
  category: 'VISITOR' | 'PARKING' | 'MAINTENANCE' | 'SECURITY' | 'SYSTEM' | 'GENERAL';
  type: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  subject?: string;
  body: string;
  variables: string[];
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface RenderTemplateRequest {
  templateId: string;
  variables: Record<string, any>;
}

export interface RenderTemplateResponse {
  subject?: string;
  body: string;
}

// ==========================================
// Notification Statistics
// ==========================================

export interface NotificationStats {
  total: number;
  sent: number;
  delivered: number;
  failed: number;
  pending: number;
  read: number;
  unread: number;
  byType: Record<'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP', number>;
  byCategory: Record<string, number>;
  byPriority: Record<'LOW' | 'NORMAL' | 'HIGH' | 'URGENT', number>;
}

// ==========================================
// Push Notification Specific Types
// ==========================================

export interface PushSubscription {
  userId: string;
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  deviceInfo?: {
    userAgent: string;
    platform?: string;
    browser?: string;
  };
  createdAt: Date | string;
  lastUsedAt?: Date | string;
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  data?: any;
  actions?: Array<{
    action: string;
    title: string;
    icon?: string;
  }>;
  tag?: string;
  requireInteraction?: boolean;
}
