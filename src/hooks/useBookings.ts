import { useCallback, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingRepository } from '../repositories/BookingRepository';
import { Amenity, AvailabilityResult, Booking, CreateBookingRequest } from '@/types/booking.types';
import { socketService } from '../services/socket.service';

const SPACES_KEY = 'shared-spaces';
const RESERVATIONS_KEY = 'my-reservations';

export const useBookings = () => {
  const queryClient = useQueryClient();

  // ============ FETCH SPACES ============

  const { data: rawSpaces = [], isLoading: spacesLoading } = useQuery({
    queryKey: [SPACES_KEY],
    queryFn: () => bookingRepository.getSpaces(),
    staleTime: 5 * 60 * 1000,
  });

  const amenities: Amenity[] = useMemo(
    () => rawSpaces.map((s) => bookingRepository.mapToAmenity(s)),
    [rawSpaces]
  );

  // ============ FETCH MY RESERVATIONS ============

  const { data: rawReservations = [], isLoading: reservationsLoading } = useQuery({
    queryKey: [RESERVATIONS_KEY],
    queryFn: () => bookingRepository.getMyReservations(),
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000, // Poll every 30s as fallback when socket isn't working
  });

  const bookings: Booking[] = useMemo(
    () => rawReservations.map((r) => bookingRepository.mapToBooking(r)),
    [rawReservations]
  );

  const isLoading = spacesLoading || reservationsLoading;

  // ============ REALTIME SOCKET LISTENERS ============

  useEffect(() => {
    const handleUpdate = () => {
      queryClient.invalidateQueries({ queryKey: [RESERVATIONS_KEY] });
    };

    socketService.on('shared-space:reservation:new', handleUpdate);
    socketService.on('shared-space:reservation:status', handleUpdate);
    socketService.on('shared-space:reservation:cancelled', handleUpdate);
    socketService.on('shared-space:reservation:queue-update', handleUpdate);

    return () => {
      socketService.off('shared-space:reservation:new', handleUpdate);
      socketService.off('shared-space:reservation:status', handleUpdate);
      socketService.off('shared-space:reservation:cancelled', handleUpdate);
      socketService.off('shared-space:reservation:queue-update', handleUpdate);
    };
  }, [queryClient]);

  // ============ DERIVED ============

  const upcomingBookings = useMemo(
    () => bookings
      .filter((b) => b.status === 'upcoming' || b.status === 'waitlisted')
      .sort((a, b) => a.date.localeCompare(b.date)),
    [bookings]
  );

  const pastBookings = useMemo(
    () => bookings
      .filter((b) => b.status === 'completed' || b.status === 'cancelled')
      .sort((a, b) => b.date.localeCompare(a.date)),
    [bookings]
  );

  // ============ MUTATIONS ============

  const createMutation = useMutation({
    mutationFn: async (req: CreateBookingRequest) => {
      const endTime = req.endTime || (() => {
        const [h, m] = req.startTime.split(':').map(Number);
        return `${String(h + req.duration).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      })();

      // Build ISO datetime strings from date + time
      const startISO = `${req.date}T${req.startTime}:00`;
      const endISO = `${req.date}T${endTime}:00`;

      const space = rawSpaces.find((s) => s.id === req.amenityId);
      return bookingRepository.createReservation(req.amenityId, {
        startTime: new Date(startISO).toISOString(),
        endTime: new Date(endISO).toISOString(),
        purpose: `Réservation ${space?.name || 'espace'}`,
        attendees: req.participants,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [RESERVATIONS_KEY] });
      queryClient.invalidateQueries({ queryKey: [SPACES_KEY] });
    },
    onError: (error) => {
      console.error('❌ createReservation mutation failed:', error);
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => bookingRepository.cancelReservation(bookingId),
    onMutate: async (bookingId: string) => {
      await queryClient.cancelQueries({ queryKey: [RESERVATIONS_KEY] });
      const prev = queryClient.getQueryData([RESERVATIONS_KEY]);
      queryClient.setQueryData([RESERVATIONS_KEY], (old: any[] | undefined) =>
        old?.map((r) => (r.id === bookingId ? { ...r, status: 'CANCELLED' } : r))
      );
      return { prev };
    },
    onError: (_err, _id, context) => {
      if (context?.prev) queryClient.setQueryData([RESERVATIONS_KEY], context.prev);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [RESERVATIONS_KEY] });
    },
  });

  // ============ HELPERS ============

  const getAmenityById = useCallback(
    (id: string): Amenity | undefined => amenities.find((a) => a.id === id),
    [amenities]
  );

  const checkAvailability = useCallback(async (
    amenityId: string,
    date: string,
    startTime: string,
    endTime: string,
    participants: number
  ): Promise<AvailabilityResult> => {
    const amenity = amenities.find((a) => a.id === amenityId);
    if (!amenity) return { available: false, reason: 'Équipement introuvable' };

    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    const [openH] = amenity.openTime.split(':').map(Number);
    const [closeH] = amenity.closeTime.split(':').map(Number);

    const startMinutes = startH * 60 + (startM || 0);
    const endMinutes = endH * 60 + (endM || 0);
    if (endMinutes <= startMinutes) {
      return { available: false, reason: "L'heure de fin doit être après le début" };
    }
    if (startH < openH || endH > closeH) {
      return { available: false, reason: `Horaire entre ${amenity.openTime} et ${amenity.closeTime}` };
    }
    if (participants > amenity.capacity) {
      return { available: false, reason: `Dépasse la capacité (max: ${amenity.capacity})` };
    }

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const todayMidnight = new Date(now);
    todayMidnight.setHours(0, 0, 0, 0);
    if (new Date(date) < todayMidnight) {
      return { available: false, reason: 'Date dans le passé' };
    }
    if (date === todayStr) {
      const minHour = now.getHours() + 1;
      if (startH < minHour) {
        return { available: false, reason: `Créneau passé (minimum ${String(minHour).padStart(2, '0')}:00)` };
      }
    }

    // Call API to check server-side conflicts (all users' reservations)
    try {
      const startISO = new Date(`${date}T${startTime}:00`).toISOString();
      const endISO = new Date(`${date}T${endTime}:00`).toISOString();
      const apiResult = await bookingRepository.checkAvailability(amenityId, startISO, endISO);

      if (!apiResult.available) {
        return {
          available: false,
          waitlistAvailable: true,
          occupied: true,
          reason: 'Ce créneau est déjà réservé — vous pouvez rejoindre la liste d\'attente',
        };
      }
    } catch (err) {
      // If API check fails, fall back to local check
      console.warn('API availability check failed, using local check:', err);
      const hasLocalConflict = bookings.some(
        (b) =>
          b.amenityId === amenityId &&
          b.date === date &&
          b.status !== 'cancelled' &&
          parseInt(b.startTime.split(':')[0]) < endH &&
          parseInt(b.endTime.split(':')[0]) > startH
      );
      if (hasLocalConflict) {
        return { available: false, waitlistAvailable: true, occupied: true, reason: 'Ce créneau est déjà réservé — vous pouvez rejoindre la liste d\'attente' };
      }
    }

    return { available: true };
  }, [amenities, bookings]);

  const createBooking = useCallback(async (req: CreateBookingRequest): Promise<Booking> => {
    const amenity = amenities.find((a) => a.id === req.amenityId);
    if (!amenity) throw new Error('Amenity not found');

    const computedEndTime = req.endTime || (() => {
      const [h, m] = req.startTime.split(':').map(Number);
      return `${String(h + req.duration).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    })();

    // Call the API and wait for the result
    const reservation = await createMutation.mutateAsync(req);

    // Map API response to Booking shape
    const queuePosition = reservation?.queuePosition;
    const isWaitlisted = reservation?.status === 'PENDING';
    return {
      id: reservation?.id || 'pending-' + Date.now(),
      amenityId: req.amenityId,
      amenityName: amenity.name,
      amenityIcon: amenity.icon,
      amenityImage: amenity.image,
      date: req.date,
      startTime: req.startTime,
      endTime: computedEndTime,
      duration: req.duration,
      status: isWaitlisted ? 'waitlisted' : 'upcoming',
      createdAt: new Date().toISOString(),
      participants: req.participants,
      queuePosition: queuePosition || null,
    };
  }, [amenities, createMutation]);

  const cancelBooking = useCallback((bookingId: string) => {
    cancelMutation.mutate(bookingId);
  }, [cancelMutation]);

  return {
    amenities,
    bookings,
    upcomingBookings,
    pastBookings,
    isLoading,
    getAmenityById,
    getTimeSlots: useCallback(() => [], []),
    createBooking,
    cancelBooking,
    checkAvailability,
  };
};
