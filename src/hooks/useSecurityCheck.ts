import { useMutation, useQuery } from '@tanstack/react-query';
import { securityCheckRepository, CheckInRequest } from '../repositories/SecurityCheckRepository';

/**
 * Hook pour le contrôle d'accès par les agents de sécurité
 */
export const useSecurityCheck = () => {
  /**
   * Vérifier un code d'accès
   */
  const verifyCodeMutation = useMutation({
    mutationFn: (code: string) => securityCheckRepository.verifyCode(code),
  });

  /**
   * Enregistrer l'arrivée et ouvrir la barrière
   */
  const checkInMutation = useMutation({
    mutationFn: (data: CheckInRequest) => securityCheckRepository.checkIn(data),
  });

  return {
    // Verify code
    verifyCode: verifyCodeMutation.mutate,
    verifyCodeAsync: verifyCodeMutation.mutateAsync,
    isVerifying: verifyCodeMutation.isPending,
    verifyError: verifyCodeMutation.error,
    visitorInfo: verifyCodeMutation.data,

    // Check in
    checkIn: checkInMutation.mutate,
    checkInAsync: checkInMutation.mutateAsync,
    isCheckingIn: checkInMutation.isPending,
    checkInError: checkInMutation.error,
    checkInResult: checkInMutation.data,

    // Reset
    resetVerification: verifyCodeMutation.reset,
    resetCheckIn: checkInMutation.reset,
  };
};
