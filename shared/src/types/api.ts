// API Request and Response Types

// ==========================================
// Base API Types
// ==========================================

export interface ApiRequest<T = any> {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  endpoint: string;
  headers?: Record<string, string>;
  params?: Record<string, any>;
  query?: Record<string, any>;
  body?: T;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
  path?: string;
  method?: string;
  statusCode: number;
}

export interface ApiValidationError extends ApiError {
  errors: Array<{
    field: string;
    message: string;
    value?: any;
  }>;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: ResponseMeta;
}

export interface ResponseMeta {
  timestamp: string;
  requestId: string;
  version?: string;
  deprecation?: {
    message: string;
    sunsetDate: string;
  };
}

// ==========================================
// Pagination Types
// ==========================================

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  cursor?: string;
}

export interface PaginatedRequest<T = any> extends PaginationParams {
  filters?: T;
}

export interface PaginatedResponse<T = any> {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
    cursor?: string;
    nextCursor?: string;
  };
}

export interface CursorPaginatedResponse<T = any> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
  total?: number;
}

// ==========================================
// Batch Operations
// ==========================================

export interface BatchRequest<T = any> {
  operations: Array<{
    id: string;
    method: 'CREATE' | 'UPDATE' | 'DELETE';
    data?: T;
  }>;
}

export interface BatchResponse<T = any> {
  results: Array<{
    id: string;
    success: boolean;
    data?: T;
    error?: ApiError;
  }>;
  summary: {
    total: number;
    succeeded: number;
    failed: number;
  };
}

// ==========================================
// File Upload Types
// ==========================================

export interface FileUploadRequest {
  file: File | Blob;
  metadata?: {
    name?: string;
    description?: string;
    tags?: string[];
    category?: string;
  };
}

export interface FileUploadResponse {
  fileId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  thumbnailUrl?: string;
  metadata?: any;
  uploadedAt: string;
}

export interface MultiFileUploadRequest {
  files: Array<File | Blob>;
  metadata?: Record<string, any>;
}

export interface MultiFileUploadResponse {
  uploaded: FileUploadResponse[];
  failed: Array<{
    fileName: string;
    error: string;
  }>;
}

// ==========================================
// Search Types
// ==========================================

export interface SearchRequest {
  query: string;
  filters?: Record<string, any>;
  facets?: string[];
  pagination?: PaginationParams;
  highlight?: boolean;
}

export interface SearchResponse<T = any> {
  results: Array<{
    item: T;
    score: number;
    highlights?: Record<string, string[]>;
  }>;
  facets?: Record<string, Array<{
    value: string;
    count: number;
  }>>;
  total: number;
  took: number; // milliseconds
}

// ==========================================
// Webhook Types
// ==========================================

export interface WebhookEvent {
  id: string;
  type: string;
  timestamp: string;
  data: any;
  metadata?: {
    organizationId?: string;
    userId?: string;
    source?: string;
  };
}

export interface WebhookDelivery {
  id: string;
  webhookId: string;
  eventId: string;
  url: string;
  status: 'pending' | 'success' | 'failed';
  attempts: number;
  responseCode?: number;
  responseBody?: string;
  error?: string;
  nextRetryAt?: string;
  deliveredAt?: string;
}

// ==========================================
// Notification Types
// ==========================================

export interface NotificationRequest {
  type: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  recipients: string[];
  subject?: string;
  message: string;
  data?: any;
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  schedule?: string;
}

export interface NotificationResponse {
  notificationId: string;
  status: 'queued' | 'sent' | 'failed' | 'scheduled';
  recipients: Array<{
    recipient: string;
    status: 'sent' | 'failed' | 'pending';
    error?: string;
  }>;
}

// ==========================================
// Export Types
// ==========================================

export interface ExportRequest {
  format: 'CSV' | 'EXCEL' | 'JSON' | 'PDF';
  entities: string[];
  filters?: Record<string, any>;
  fields?: string[];
  dateRange?: {
    from: string;
    to: string;
  };
}

export interface ExportResponse {
  exportId: string;
  status: 'processing' | 'completed' | 'failed';
  format: string;
  downloadUrl?: string;
  expiresAt?: string;
  size?: number;
  error?: string;
}

// ==========================================
// Analytics Types
// ==========================================

export interface AnalyticsRequest {
  metrics: string[];
  dimensions?: string[];
  dateRange: {
    from: string;
    to: string;
  };
  granularity?: 'hour' | 'day' | 'week' | 'month';
  filters?: Record<string, any>;
}

export interface AnalyticsResponse {
  metrics: Record<string, {
    value: number;
    change?: number;
    changePercent?: number;
  }>;
  series?: Array<{
    timestamp: string;
    values: Record<string, number>;
  }>;
  dimensions?: Record<string, Array<{
    name: string;
    value: number;
  }>>;
}

// ==========================================
// Health Check Types
// ==========================================

export interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  version: string;
  uptime: number;
  timestamp: string;
  services: Record<string, {
    status: 'up' | 'down' | 'degraded';
    responseTime?: number;
    error?: string;
  }>;
  checks: Array<{
    name: string;
    status: 'pass' | 'fail' | 'warn';
    message?: string;
  }>;
}

// ==========================================
// Rate Limiting Types
// ==========================================

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: string;
  retryAfter?: number;
}

export interface RateLimitResponse {
  error: 'RATE_LIMITED';
  message: string;
  rateLimit: RateLimitInfo;
}

// ==========================================
// WebSocket Message Types
// ==========================================

export interface WebSocketMessage<T = any> {
  id: string;
  type: string;
  channel?: string;
  data: T;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface WebSocketSubscription {
  channel: string;
  events?: string[];
  filters?: Record<string, any>;
}

export interface WebSocketError {
  code: string;
  message: string;
  reconnect: boolean;
  retryAfter?: number;
}

// ==========================================
// API Documentation Types
// ==========================================

export interface ApiEndpoint {
  path: string;
  method: string;
  summary: string;
  description?: string;
  tags?: string[];
  parameters?: Array<{
    name: string;
    in: 'path' | 'query' | 'body' | 'header';
    required: boolean;
    type: string;
    description?: string;
    example?: any;
  }>;
  responses: Record<number, {
    description: string;
    schema?: any;
    examples?: any;
  }>;
  security?: string[];
  deprecated?: boolean;
}