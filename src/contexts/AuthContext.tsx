import React, { createContext, useContext, ReactNode, useMemo } from 'react';
import { useAuth as useAuthHook } from '../hooks/useAuth';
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

  // Pas de useMemo - le useRef dans useAuth() devrait empêcher les re-renders inutiles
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
