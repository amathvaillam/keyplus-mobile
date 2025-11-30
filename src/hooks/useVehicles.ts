import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { vehicleRepository } from '../repositories/VehicleRepository';
import { CreateVehicleRequest, UpdateVehicleRequest } from '../types/vehicle.types';

/**
 * Hook pour gérer les véhicules
 */
export const useVehicles = () => {
  const queryClient = useQueryClient();

  // Query pour récupérer tous les véhicules
  const {
    data: vehicles,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['vehicles'],
    queryFn: () => vehicleRepository.getAll(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Mutation pour créer un véhicule
  const createMutation = useMutation({
    mutationFn: (data: CreateVehicleRequest) => vehicleRepository.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
    },
  });

  // Mutation pour mettre à jour un véhicule
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateVehicleRequest }) =>
      vehicleRepository.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
    },
  });

  // Mutation pour supprimer un véhicule
  const deleteMutation = useMutation({
    mutationFn: (id: string) => vehicleRepository.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
    },
  });

  // Mutation pour définir comme véhicule principal
  const setPrimaryMutation = useMutation({
    mutationFn: (id: string) => vehicleRepository.setPrimary(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
    },
  });

  return {
    // Données
    vehicles: vehicles || [],
    isLoading,
    error,

    // Véhicule principal
    primaryVehicle: vehicles?.find((v) => v.isPrimary),

    // Mutations
    createVehicle: createMutation.mutate,
    createVehicleAsync: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    createError: createMutation.error,

    updateVehicle: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error,

    deleteVehicle: deleteMutation.mutate,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,

    setPrimary: setPrimaryMutation.mutate,
    isSettingPrimary: setPrimaryMutation.isPending,
  };
};

/**
 * Hook pour récupérer un véhicule spécifique
 */
export const useVehicle = (id: string) => {
  const {
    data: vehicle,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['vehicles', id],
    queryFn: () => vehicleRepository.getById(id),
    enabled: !!id,
  });

  return {
    vehicle,
    isLoading,
    error,
  };
};
