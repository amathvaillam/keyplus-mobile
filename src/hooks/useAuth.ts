import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect, useRef } from 'react';
import { authRepository } from '../repositories/AuthRepository';
import { storageService } from '../services/storage.service';
import { LoginCredentials, User } from '../types/auth.types';
import { apiClient } from '../api/client';
import { NotificationsService } from '../services/notifications.service';

/**
 * Hook pour gérer l'authentification
 */
export const useAuth = () => {
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState<boolean | null>(null);
  const [authError, setAuthError] = useState<boolean>(false);
  const [isLoggingOutRef, setIsLoggingOutRef] = useState<boolean>(false);

  // useRef pour persister l'état entre les renders
  const isCheckingRef = useRef(false);
  const hasCheckedRef = useRef(false);

  // Vérifier si un token existe au montage - UNE SEULE FOIS
  useEffect(() => {
    // Si déjà vérifié ou en cours de vérification, ne rien faire
    if (hasCheckedRef.current || isCheckingRef.current) {
      console.log('[useAuth] Token check skipped - already done or in progress');
      return;
    }

    const checkToken = async () => {
      isCheckingRef.current = true;
      console.log('[useAuth] Checking token...');

      try {
        const token = await storageService.getAccessToken();
        console.log('[useAuth] Token found:', !!token);
        setHasToken(!!token);
        if (!token) {
          setAuthError(false);
        }
        hasCheckedRef.current = true; // Marquer comme vérifié
      } finally {
        isCheckingRef.current = false;
      }
    };

    checkToken();
  }, []); // Pas de dépendances - s'exécute UNE fois

  // Query pour récupérer le profil utilisateur
  // Ne s'exécute que si un token existe et pas d'erreur d'auth
  const {
    data: user,
    isLoading: isLoadingProfile,
    error: profileError,
  } = useQuery({
    queryKey: ['user', 'profile'],
    queryFn: async () => {
      console.log('[useAuth] Fetching profile...');
      try {
        const profile = await authRepository.getProfile();
        console.log('[useAuth] Profile fetched successfully:', profile?.email);
        return profile;
      } catch (error) {
        console.log('[useAuth] Profile fetch failed:', error);
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes - évite que React Query garde la query en cache
    retry: false,
    enabled: hasToken === true && !authError && !isLoggingOutRef, // Bloquer pendant logout
    refetchOnMount: false, // Ne pas recharger automatiquement au montage
    refetchOnWindowFocus: false, // Ne pas recharger au focus
    refetchOnReconnect: false, // Ne pas refetch sur reconnexion réseau
  });

  console.log('[useAuth] Query state - enabled:', hasToken === true && !authError && !isLoggingOutRef, 'isLoading:', isLoadingProfile, 'hasUser:', !!user, 'hasError:', !!profileError);

  // Gérer les erreurs d'authentification pour éviter les boucles
  useEffect(() => {
    if (profileError) {
      const error = profileError as any;
      const isUnauthorized = error?.statusCode === 401;
      const isNetworkError = error?.code === 'NETWORK_ERROR' || error?.message?.includes('Network Error');

      // Gérer les erreurs 401 (token invalide/expiré)
      if (isUnauthorized) {
        console.log('[useAuth] Profile error 401 detected - clearing auth');

        // Ne changer l'état qu'UNE fois pour éviter les boucles
        setAuthError((prev) => {
          if (!prev) {
            console.log('[useAuth] Setting authError to true');
            return true;
          }
          return prev;
        });

        setHasToken((prev) => {
          if (prev !== false) {
            console.log('[useAuth] Setting hasToken to false');
            return false;
          }
          return prev;
        });
      }

      // Gérer les erreurs réseau - désactiver la query mais ne pas supprimer le token
      // L'utilisateur pourra réessayer manuellement
      if (isNetworkError) {
        console.log('[useAuth] Network error detected - disabling auto-retry');
        setAuthError((prev) => {
          if (!prev) {
            console.log('[useAuth] Setting authError to true (network)');
            return true;
          }
          return prev;
        });
      }
    }
  }, [profileError]);

  // Mutation pour la connexion
  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await authRepository.login(credentials);

      // Sauvegarder les tokens et l'utilisateur
      await storageService.saveAccessToken(response.accessToken);
      if (response.refreshToken) {
        await storageService.saveRefreshToken(response.refreshToken);
      }
      await storageService.saveUser(response.user);

      return response;
    },
    onSuccess: async (data) => {
      // Mettre à jour le cache et l'état du token
      queryClient.setQueryData(['user', 'profile'], data.user);
      setHasToken(true);
      setAuthError(false); // Reset auth error on successful login

      // Enregistrer le token push après la connexion
      try {
        const pushToken = await NotificationsService.getExpoPushToken();
        if (pushToken) {
          await authRepository.registerPushToken(pushToken);
          console.log('✅ Token push enregistré avec succès');
        }
      } catch (error) {
        console.error('❌ Error lors de l\'enregistrement du token push:', error);
        // Ne pas bloquer la connexion si l'enregistrement du token échoue
      }
    },
  });

  // Mutation pour la déconnexion
  const logoutMutation = useMutation({
    mutationFn: async () => {
      // Bloquer immédiatement toute nouvelle requête profile
      setIsLoggingOutRef(true);

      // Indiquer qu'une déconnexion volontaire est en cours AVANT toute opération
      apiClient.setLoggingOut(true);

      try {
        // Petit délai pour s'assurer que le flag est bien défini
        await new Promise(resolve => setTimeout(resolve, 10));

        // Delete le token push avant la déconnexion
        try {
          await authRepository.removePushToken();
          console.log('✅ Token push supprimé');
        } catch (error) {
          console.error('❌ Error lors de la suppression du token push:', error);
          // Continuer même si la suppression échoue
        }

        // Tenter l'appel API mais ne pas échouer si le token est expiré
        await authRepository.logout();
      } catch (error: any) {
        // Ignorer les erreurs 401 pendant la déconnexion
        if (error?.statusCode !== 401) {
          console.error('Logout API error:', error);
        }
      } finally {
        // Toujours nettoyer le stockage local
        await storageService.clearAuth();
        // Réinitialiser les flags après un court délai pour éviter les race conditions
        setTimeout(() => {
          apiClient.setLoggingOut(false);
          setIsLoggingOutRef(false);
        }, 100);
      }
    },
    onSuccess: () => {
      // Delete explicitement le profil utilisateur du cache
      queryClient.setQueryData(['user', 'profile'], null);
      // Ne PAS appeler queryClient.clear() - trop agressif
      // Invalider seulement les queries liées à l'auth
      queryClient.removeQueries({ queryKey: ['user'] });
      // Mettre à jour l'état du token
      setHasToken(false);
      setAuthError(false); // Reset auth error on logout
    },
  });

  // Mutation pour mettre à jour le profil
  const updateProfileMutation = useMutation({
    mutationFn: (data: Partial<User>) => authRepository.updateProfile(data),
    onSuccess: (updatedUser) => {
      // Mettre à jour le cache
      queryClient.setQueryData(['user', 'profile'], updatedUser);
      storageService.saveUser(updatedUser);
    },
  });

  // Mutation pour changer le mot de passe
  const changePasswordMutation = useMutation({
    mutationFn: ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string;
      newPassword: string;
    }) => authRepository.changePassword(currentPassword, newPassword),
  });

  // Mutation pour demander la réinitialisation du mot de passe
  const requestPasswordResetMutation = useMutation({
    mutationFn: (email: string) => authRepository.requestPasswordReset(email),
  });

  // Mutation pour réinitialiser le mot de passe
  const resetPasswordMutation = useMutation({
    mutationFn: ({
      token,
      newPassword,
    }: {
      token: string;
      newPassword: string;
    }) => authRepository.resetPassword(token, newPassword),
  });

  // Méthode pour réessayer de charger le profil après une erreur réseau
  const retryAuth = () => {
    console.log('[useAuth] Manual retry requested');
    setAuthError(false); // Réactiver la query
    queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
  };

  return {
    // Données
    user,
    isAuthenticated: !!user,
    isLoading: hasToken === null || isLoadingProfile, // Attendre la vérification du token ET le chargement du profil
    hasNetworkError: authError && hasToken === true && !user, // Erreur réseau si: erreur + token présent + pas d'utilisateur
    profileError,

    // Actions
    retryAuth,

    // Mutations
    login: loginMutation.mutate,
    loginAsync: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,

    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,

    updateProfile: updateProfileMutation.mutate,
    isUpdatingProfile: updateProfileMutation.isPending,
    updateProfileError: updateProfileMutation.error,

    changePassword: changePasswordMutation.mutate,
    isChangingPassword: changePasswordMutation.isPending,
    changePasswordError: changePasswordMutation.error,

    requestPasswordReset: requestPasswordResetMutation.mutate,
    isRequestingPasswordReset: requestPasswordResetMutation.isPending,

    resetPassword: resetPasswordMutation.mutate,
    isResettingPassword: resetPasswordMutation.isPending,
  };
};
