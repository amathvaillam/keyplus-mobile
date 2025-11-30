import { useState, useEffect } from 'react';
import { BiometricAuthService } from '@/services/biometricAuth.service';

export const useBiometric = () => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('Biométrie');
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      setIsLoading(true);
      const available = await BiometricAuthService.isAvailable();
      setIsAvailable(available);

      if (available) {
        const { description } = await BiometricAuthService.getSupportedTypes();
        setBiometricType(description);

        const enabled = await BiometricAuthService.isBiometricEnabled();
        setIsEnabled(enabled);
      }
    } catch (error) {
      console.error('Error checking biometric availability:', error);
      setIsAvailable(false);
    } finally {
      setIsLoading(false);
    }
  };

  const authenticate = async (promptMessage?: string) => {
    return await BiometricAuthService.authenticate(promptMessage);
  };

  const toggleBiometric = async (enabled: boolean) => {
    if (!isAvailable) {
      return {
        success: false,
        error: 'La biométrie n\'est pas disponible sur cet appareil',
      };
    }

    if (enabled) {
      // Demander authentification avant d'activer
      const authResult = await BiometricAuthService.authenticate(
        'Authentifiez-vous pour activer la biométrie'
      );

      if (!authResult.success) {
        return authResult;
      }
    }

    try {
      await BiometricAuthService.setBiometricEnabled(enabled);
      setIsEnabled(enabled);
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Error lors de la modification du paramètre',
      };
    }
  };

  return {
    isAvailable,
    isEnabled,
    isLoading,
    biometricType,
    authenticate,
    toggleBiometric,
    refresh: checkBiometricAvailability,
  };
};
