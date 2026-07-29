import { apiClient } from '../api/client';

// ============ API TYPES ============

export interface SharedSpace {
  id: string;
  name: string;
  description?: string;
  type: string;
  capacity?: number;
  location?: string;
  amenities?: string;
  rules?: string;
  imageUrl?: string;
  isActive: boolean;
  requiresApproval: boolean;
  openingHours?: string;
  minBookingHours?: number;
  maxBookingHours?: number;
  advanceBookingDays?: number;
}

export interface SpaceReservation {
  id: string;
  spaceId: string;
  userId: string;
  startTime: string;
  endTime: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';
  purpose?: string;
  attendees?: number;
  notes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  adminNotes?: string;
  createdAt: string;
  cancelledAt?: string;
  queuePosition?: number | null;
  space?: {
    id: string;
    name: string;
    type: string;
    imageUrl?: string;
    location?: string;
  };
}

// ============ ICON MAPPING ============

const TYPE_ICONS: Record<string, string> = {
  GYM: 'fitness-outline',
  POOL: 'water-outline',
  EVENT_HALL: 'people-outline',
  MEETING_ROOM: 'laptop-outline',
  GARDEN: 'leaf-outline',
  ROOFTOP: 'sunny-outline',
  OTHER: 'grid-outline',
};

const TYPE_IMAGES: Record<string, string> = {
  GYM: 'https://picsum.photos/id/452/600/400',
  POOL: 'https://picsum.photos/id/308/600/400',
  EVENT_HALL: 'https://picsum.photos/id/164/600/400',
  MEETING_ROOM: 'https://picsum.photos/id/180/600/400',
  GARDEN: 'https://picsum.photos/id/292/600/400',
  ROOFTOP: 'https://picsum.photos/id/274/600/400',
  OTHER: 'https://picsum.photos/id/225/600/400',
};

// ============ HELPERS ============

function parseOpeningHours(raw?: string): { open: string; close: string } | null {
  if (!raw) return null;
  try {
    const hours = JSON.parse(raw);
    // Get today's day name
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const today = days[new Date().getDay()];
    return hours[today] || hours.monday || null;
  } catch {
    return null;
  }
}

function parseRules(raw?: string): string[] {
  if (!raw) return [];
  // Rules are stored as plain text, split by period or newline
  return raw.split(/[.\n]/).map(r => r.trim()).filter(Boolean);
}

// ============ REPOSITORY ============

class BookingRepository {
  async getSpaces(): Promise<SharedSpace[]> {
    const res = await apiClient.get<SharedSpace[]>('/shared-spaces');
    return res.data ?? [];
  }

  async getMyReservations(status?: string): Promise<SpaceReservation[]> {
    const params = status ? { status } : {};
    const res = await apiClient.get<SpaceReservation[]>('/shared-spaces/my/reservations', { params });
    return res.data ?? [];
  }

  async createReservation(spaceId: string, data: {
    startTime: string;
    endTime: string;
    purpose: string;
    attendees?: number;
    notes?: string;
  }): Promise<SpaceReservation> {
    const res = await apiClient.post<SpaceReservation>(`/shared-spaces/${spaceId}/reserve`, data);
    return res.data!;
  }

  async cancelReservation(reservationId: string): Promise<void> {
    await apiClient.patch(`/shared-spaces/reservations/${reservationId}/cancel`);
  }

  async checkAvailability(spaceId: string, startTime: string, endTime: string): Promise<{
    available: boolean;
    conflicts: SpaceReservation[];
  }> {
    const res = await apiClient.post<{ available: boolean; conflicts: SpaceReservation[] }>(
      `/shared-spaces/${spaceId}/check-availability`,
      { startTime, endTime }
    );
    return res.data!;
  }

  /** Map a SharedSpace from API to the Amenity shape used by the UI */
  mapToAmenity(space: SharedSpace) {
    const hours = parseOpeningHours(space.openingHours);
    return {
      id: space.id,
      name: space.name,
      description: space.description || '',
      icon: TYPE_ICONS[space.type] || 'grid-outline',
      image: space.imageUrl || TYPE_IMAGES[space.type] || TYPE_IMAGES.OTHER,
      capacity: space.capacity || 10,
      rules: parseRules(space.rules),
      openTime: hours?.open || '08:00',
      closeTime: hours?.close || '22:00',
      availableSpots: space.capacity || 10,
      requiresApproval: space.requiresApproval,
      minBookingHours: space.minBookingHours || 1,
      maxBookingHours: space.maxBookingHours || 8,
    };
  }

  /** Map a SpaceReservation from API to the Booking shape used by the UI */
  mapToBooking(reservation: SpaceReservation) {
    const start = new Date(reservation.startTime);
    const end = new Date(reservation.endTime);
    const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);

    // Map API status to mobile status
    let status: 'upcoming' | 'completed' | 'cancelled' | 'waitlisted';
    switch (reservation.status) {
      case 'PENDING': status = 'waitlisted'; break;
      case 'APPROVED': status = 'upcoming'; break;
      case 'COMPLETED': status = 'completed'; break;
      case 'CANCELLED':
      case 'REJECTED': status = 'cancelled'; break;
      default: status = 'upcoming';
    }

    return {
      id: reservation.id,
      amenityId: reservation.spaceId,
      amenityName: reservation.space?.name || 'Espace',
      amenityIcon: TYPE_ICONS[reservation.space?.type || 'OTHER'] || 'grid-outline',
      amenityImage: reservation.space?.imageUrl || TYPE_IMAGES[reservation.space?.type || 'OTHER'] || TYPE_IMAGES.OTHER,
      date: start.toISOString().split('T')[0],
      startTime: start.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: false }),
      endTime: end.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: false }),
      duration: durationHours,
      status,
      createdAt: reservation.createdAt,
      participants: reservation.attendees,
      purpose: reservation.purpose,
      queuePosition: reservation.queuePosition || null,
    };
  }
}

export const bookingRepository = new BookingRepository();
