import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import { useAuth as useAuthHook } from '../hooks/useAuth';
import { socketService } from '../services/socket.service';
import type { User } from '../types/auth.types';

interface AuthContextType {
  user: User | undefined;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasNetworkError: boolean;
  profileError: any;
  retryAuth: () => void;
  login: any;
  loginAsync: any;
  isLoggingIn: boolean;
  loginError: any;
  logout: any;
  isLoggingOut: boolean;
  updateProfile: any;
  isUpdatingProfile: boolean;
  updateProfileError: any;
  changePassword: any;
  isChangingPassword: boolean;
  changePasswordError: any;
  requestPasswordReset: any;
  isRequestingPasswordReset: boolean;
  resetPassword: any;
  isResettingPassword: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Provider pour partager l'état d'authentification dans toute l'app
 * Évite les appels multiples à useAuth() qui créent des boucles
 */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[AuthProvider] Rendering');
  const auth = useAuthHook();

  // Connecter le socket automatiquement quand l'utilisateur est authentifié
  useEffect(() => {
    if (auth.isAuthenticated) {
      socketService.connect();
    } else {
      socketService.disconnect();
    }
  }, [auth.isAuthenticated]);

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook pour accéder à l'authentification depuis n'importe où
 * DOIT être utilisé à l'intérieur d'un AuthProvider
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
