import { useMemo, useCallback, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { maintenanceRepository, MaintenanceFilters } from '../repositories/MaintenanceRepository';
import {
  MaintenanceRequest,
  CreateRequestPayload,
} from '@/types/request.types';
import { socketService } from '@/services/socket.service';

/**
 * Hook pour gérer les tickets de maintenance
 */
export const useRequests = (filters?: MaintenanceFilters) => {
  const queryClient = useQueryClient();

  // Query pour récupérer tous les tickets
  const {
    data: requests,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['maintenance-tickets', filters],
    queryFn: () => maintenanceRepository.getAll(filters),
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Real-time socket listeners
  useEffect(() => {
    const handleUpdate = () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-tickets'] });
    };
    socketService.on('maintenance:ticket:created', handleUpdate);
    socketService.on('maintenance:ticket:updated', handleUpdate);
    return () => {
      socketService.off('maintenance:ticket:created', handleUpdate);
      socketService.off('maintenance:ticket:updated', handleUpdate);
    };
  }, [queryClient]);

  // Computed : filtrer par statut
  const openRequests = useMemo(
    () => (requests ?? []).filter((r) => r.status === 'OPEN' || r.status === 'IN_PROGRESS' || r.status === 'WAITING_PARTS'),
    [requests]
  );

  const inProgressRequests = useMemo(
    () => (requests ?? []).filter((r) => r.status === 'IN_PROGRESS'),
    [requests]
  );

  const resolvedRequests = useMemo(
    () => (requests ?? []).filter((r) => r.status === 'RESOLVED' || r.status === 'CLOSED'),
    [requests]
  );

  // Mutation pour créer un ticket
  const createMutation = useMutation({
    mutationFn: (data: CreateRequestPayload) => maintenanceRepository.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-tickets'] });
    },
  });

  // Lookup par ID depuis le cache
  const getRequestById = useCallback(
    (id: string): MaintenanceRequest | undefined => {
      return (requests ?? []).find((r) => r.id === id);
    },
    [requests]
  );

  return {
    // Données
    requests: requests ?? [],
    isLoading,
    error,
    refetch,

    // Filtres
    openRequests,
    inProgressRequests,
    resolvedRequests,

    // Lookup
    getRequestById,

    // Mutations
    createRequest: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    createError: createMutation.error,
  };
};

/**
 * Hook pour les messages d'un ticket spécifique
 */
export const useRequestMessages = (ticketId: string) => {
  const queryClient = useQueryClient();

  const {
    data: messages,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['maintenance-messages', ticketId],
    queryFn: () => maintenanceRepository.getMessages(ticketId),
    enabled: !!ticketId,
    staleTime: 30 * 1000, // 30 secondes
  });

  // Écouter les notifications socket pour rafraîchir les messages en temps réel
  useEffect(() => {
    const handleNotification = (event: any) => {
      const metadata = event?.data?.metadata;
      if (metadata?.ticketId === ticketId) {
        queryClient.invalidateQueries({ queryKey: ['maintenance-messages', ticketId] });
      }
    };

    socketService.on('notification:new', handleNotification);

    const handleMaintenanceMessage = (data: any) => {
      if (data.ticketId === ticketId) {
        queryClient.invalidateQueries({ queryKey: ['maintenance-messages', ticketId] });
      }
    };
    socketService.on('maintenance:message:new', handleMaintenanceMessage);

    return () => {
      socketService.off('notification:new', handleNotification);
      socketService.off('maintenance:message:new', handleMaintenanceMessage);
    };
  }, [ticketId, queryClient]);

  const addMessageMutation = useMutation({
    mutationFn: (content: string) => maintenanceRepository.addMessage(ticketId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-messages', ticketId] });
    },
  });

  return {
    messages: messages ?? [],
    isLoadingMessages: isLoading,
    messagesError: error,
    addMessage: addMessageMutation.mutateAsync,
    isAddingMessage: addMessageMutation.isPending,
  };
};
