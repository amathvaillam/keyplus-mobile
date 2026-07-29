/**
 * Invitation Types
 */

export enum VisitorType {
  GUEST = 'GUEST',
  FAMILY = 'FAMILY',
  SERVICE = 'SERVICE',
}

export interface Invitation {
  id: string;
  visitorName: string;
  visitorEmail?: string;
  visitorPhone?: string;
  phone?: string; // Alias pour visitorPhone (pour compatibilité avec l'API)
  email?: string; // Alias pour visitorEmail (pour compatibilité avec l'API)
  visitorType?: VisitorType;
  vehiclePlateNumber?: string;
  vehicleModel?: string;
  vehicleColor?: string;
  visitDate: string;
  visitTimeStart: string;
  visitTimeEnd: string;
  parkingSpotId?: string;
  parkingRequired?: boolean;
  accessCode: string;
  qrCode?: string;
  status: InvitationStatus;
  notes?: string;
  createdByUserId: string;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  expectedDuration?: number; // Durée autorisée en heures
  actualArrival?: string;
  actualDeparture?: string;
  parkingSpot?: {
    id: string;
    spotNumber: string;
  };
}

export enum InvitationStatus {
  PENDING = 'PENDING',
  ARRIVED = 'ARRIVED',
  DEPARTED = 'DEPARTED',
  CANCELLED = 'CANCELLED',
  // Legacy statuts (pour compatibilité)
  ACTIVE = 'ACTIVE',
  USED = 'USED',
  EXPIRED = 'EXPIRED',
}

export interface CreateInvitationRequest {
  visitorName: string;
  visitorEmail?: string;
  visitorPhone: string;
  visitorType?: VisitorType;
  vehiclePlateNumber: string;
  vehicleModel?: string;
  vehicleColor?: string;
  visitDate: string;
  visitTimeStart: string;
  visitTimeEnd: string;
  parkingSpotId?: string;
  parkingRequired?: boolean;
  notes?: string;
}

export interface UpdateInvitationRequest extends Partial<CreateInvitationRequest> {
  status?: InvitationStatus;
}

export interface InvitationFilters {
  status?: InvitationStatus;
  startDate?: string;
  endDate?: string;
}
