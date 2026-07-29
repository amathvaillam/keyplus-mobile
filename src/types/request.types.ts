export type RequestType = 'LIGHTING' | 'VENTILATION' | 'BARRIER' | 'ELEVATOR' | 'PLUMBING' | 'OTHER';
export type RequestStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING_PARTS' | 'RESOLVED' | 'CLOSED';
export type RequestPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface RequestMessage {
  id: string;
  content: string;
  author: {
    id: string;
    name: string;
    role?: string;
  };
  isStaff: boolean;
  createdAt: string;
}

export interface MaintenanceRequest {
  id: string;
  type: RequestType;
  title: string;
  description: string;
  zone?: string;
  status: RequestStatus;
  priority: RequestPriority;
  slaDeadline?: string;
  resolution?: string;
  reporter?: { id: string; name: string; role: string };
  technician?: { id: string; name: string } | null;
  messages: RequestMessage[];
  _count?: { messages: number };
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
}

export interface CreateRequestPayload {
  type: RequestType;
  title: string;
  description: string;
  priority?: RequestPriority;
  zone?: string;
}
