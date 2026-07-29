export interface Amenity {
  id: string;
  name: string;
  description: string;
  icon: string;
  image: string;
  capacity: number;
  rules: string[];
  pricing?: string;
  openTime: string;
  closeTime: string;
  availableSpots: number;
  minBookingHours?: number;
  maxBookingHours?: number;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled' | 'waitlisted';

export interface Booking {
  id: string;
  amenityId: string;
  amenityName: string;
  amenityIcon: string;
  amenityImage: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number; // in hours
  status: BookingStatus;
  createdAt: string;
  participants?: number;
  queuePosition?: number | null;
}

export interface CreateBookingRequest {
  amenityId: string;
  date: string;
  startTime: string;
  duration: number;
  endTime?: string;
  participants?: number;
}

export interface AvailabilityResult {
  available: boolean;
  reason?: string;
  waitlistAvailable?: boolean;
  /** true when the slot has an existing reservation by another user */
  occupied?: boolean;
}
