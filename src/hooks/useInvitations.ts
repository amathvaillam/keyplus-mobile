import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invitationRepository } from '../repositories/InvitationRepository';
import {
  CreateInvitationRequest,
  UpdateInvitationRequest,
  InvitationFilters,
} from '../types/invitation.types';

/**
 * Hook pour gérer les invitations
 */
export const useInvitations = (filters?: InvitationFilters) => {
  const queryClient = useQueryClient();

  // Query pour récupérer toutes les invitations
  const {
    data: invitations,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['invitations', filters],
    queryFn: () => invitationRepository.getAll(filters),
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Mutation pour créer une invitation
  const createMutation = useMutation({
    mutationFn: (data: CreateInvitationRequest) =>
      invitationRepository.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    },
  });

  // Mutation pour mettre à jour une invitation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateInvitationRequest }) =>
      invitationRepository.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    },
  });

  // Mutation pour annuler une invitation
  const cancelMutation = useMutation({
    mutationFn: (id: string) => invitationRepository.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    },
  });

  // Mutation pour prolonger une invitation
  const extendMutation = useMutation({
    mutationFn: ({ id, newEndTime }: { id: string; newEndTime: string }) =>
      invitationRepository.extend(id, newEndTime),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    },
  });

  // Mutation pour partager une invitation
  const shareMutation = useMutation({
    mutationFn: ({
      id,
      method,
    }: {
      id: string;
      method: 'sms' | 'email' | 'whatsapp';
    }) => invitationRepository.share(id, method),
  });

  return {
    // Données
    invitations: invitations || [],
    isLoading,
    error,

    // Filtrer par statut
    pendingInvitations: invitations?.filter((inv) => inv.status === 'PENDING') || [],
    activeInvitations: invitations?.filter((inv) => inv.status === 'ACTIVE') || [],
    completedInvitations:
      invitations?.filter((inv) => inv.status === 'USED' || inv.status === 'EXPIRED') ||
      [],

    // Mutations
    createInvitation: createMutation.mutate,
    createInvitationAsync: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    createError: createMutation.error,

    updateInvitation: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error,

    cancelInvitation: cancelMutation.mutate,
    isCancelling: cancelMutation.isPending,
    cancelError: cancelMutation.error,

    extendInvitation: extendMutation.mutate,
    isExtending: extendMutation.isPending,
    extendError: extendMutation.error,

    shareInvitation: shareMutation.mutate,
    isSharing: shareMutation.isPending,
    shareError: shareMutation.error,
  };
};

/**
 * Hook pour récupérer une invitation spécifique
 */
export const useInvitation = (id: string) => {
  const {
    data: invitation,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['invitations', id],
    queryFn: () => invitationRepository.getById(id),
    enabled: !!id,
  });

  return {
    invitation,
    isLoading,
    error,
  };
};
