import { useState, useMemo, useCallback, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { serviceRepository, CreateBookingPayload } from '../repositories/ServiceRepository';
import { Service, BookedService, ServiceCategory } from '@/types/service.types';
import { socketService } from '@/services/socket.service';

/**
 * Hook pour les services résidentiels (connecté à l'API)
 */
export const useServices = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(null);

  // Query: services
  const {
    data: services,
    isLoading: isLoadingServices,
    refetch: refetchServices,
  } = useQuery({
    queryKey: ['services'],
    queryFn: () => serviceRepository.getAll(),
    staleTime: 2 * 60 * 1000,
  });

  // Query: bookings
  const {
    data: bookedServices,
    isLoading: isLoadingBookings,
    refetch: refetchBookings,
  } = useQuery({
    queryKey: ['service-bookings'],
    queryFn: () => serviceRepository.getBookings(),
    staleTime: 1 * 60 * 1000,
  });

  // Real-time socket listeners
  useEffect(() => {
    const handleServiceUpdate = () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
    };
    const handleBookingUpdate = () => {
      queryClient.invalidateQueries({ queryKey: ['service-bookings'] });
    };

    socketService.on('service:created', handleServiceUpdate);
    socketService.on('service:updated', handleServiceUpdate);
    socketService.on('service:deleted', handleServiceUpdate);
    socketService.on('service:booking:created', handleBookingUpdate);
    socketService.on('service:booking:updated', handleBookingUpdate);

    return () => {
      socketService.off('service:created', handleServiceUpdate);
      socketService.off('service:updated', handleServiceUpdate);
      socketService.off('service:deleted', handleServiceUpdate);
      socketService.off('service:booking:created', handleBookingUpdate);
      socketService.off('service:booking:updated', handleBookingUpdate);
    };
  }, [queryClient]);

  // Mutation: create booking
  const bookMutation = useMutation({
    mutationFn: (data: CreateBookingPayload) => serviceRepository.createBooking(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-bookings'] });
    },
  });

  // Mutation: cancel booking
  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      serviceRepository.updateBooking(id, { status: 'cancelled', cancelReason: reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-bookings'] });
    },
  });

  // Filtered services
  const filteredServices = useMemo(() => {
    let filtered = services ?? [];
    if (selectedCategory) {
      filtered = filtered.filter((s) => s.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.provider.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [services, selectedCategory, searchQuery]);

  const popularServices = useMemo(() => {
    return [...(services ?? [])].sort((a, b) => b.reviewCount - a.reviewCount);
  }, [services]);

  // A booking is "past" when its status is terminal (completed/cancelled) OR
  // when its end time has passed (endDate, or scheduledDate if no endDate).
  const isBookingPast = (b: BookedService): boolean => {
    if (b.status === 'completed' || b.status === 'cancelled') return true;
    const endRef = b.endDate || b.scheduledDate;
    if (!endRef) return false;
    return new Date(endRef).getTime() < Date.now();
  };

  const activeBookings = useMemo(
    () => (bookedServices ?? []).filter((b) => !isBookingPast(b)),
    [bookedServices]
  );

  const pastBookings = useMemo(
    () => (bookedServices ?? []).filter((b) => isBookingPast(b)),
    [bookedServices]
  );

  const getServiceById = useCallback(
    (id: string) => (services ?? []).find((s) => s.id === id),
    [services]
  );

  return {
    services: services ?? [],
    filteredServices,
    popularServices,
    bookedServices: bookedServices ?? [],
    activeBookings,
    pastBookings,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    getServiceById,
    isLoading: isLoadingServices,
    isLoadingBookings,
    refetchServices,
    refetchBookings,
    bookService: bookMutation.mutateAsync,
    isBooking: bookMutation.isPending,
    cancelBooking: cancelMutation.mutateAsync,
    isCancelling: cancelMutation.isPending,
  };
};
