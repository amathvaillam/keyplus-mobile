import { apiClient } from '../api/client';
import { LoginCredentials, User, AuthTokens } from '../types/auth.types';

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ApiLoginResponse {
  success: boolean;
  token: string;
  user: User;
  expiresAt?: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
}

/**
 * Repository pour la gestion de l'authentification
 */
export class AuthRepository {
  /**
   * Connexion utilisateur
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await apiClient.post<ApiLoginResponse>('/auth/login', credentials);

    // L'API retourne directement { success, token, user }, pas encapsulé dans data
    // Donc response est déjà l'objet ApiLoginResponse
    const apiResponse = response as any as ApiLoginResponse;

    // Mapper la réponse de l'API vers le format attendu par l'app
    return {
      user: apiResponse.user,
      accessToken: apiResponse.token,
      refreshToken: apiResponse.token, // Utiliser le même token comme refresh token pour le moment
    };
  }

  /**
   * Rafraîchir le token d'accès
   */
  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    const response = await apiClient.post<RefreshTokenResponse>('/auth/refresh', {
      refreshToken,
    });
    return response.data!;
  }

  /**
   * Logout
   */
  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  }

  /**
   * Récupérer le profil utilisateur
   */
  async getProfile(): Promise<User> {
    const response = await apiClient.get<any>('/auth/profile');
    // L'API retourne { success: true, data: user }
    return response.data || response;
  }

  /**
   * Mettre à jour le profil
   */
  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await apiClient.put<User>('/users/me', data);
    return response.data!;
  }

  /**
   * Change password
   */
  async changePassword(
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    await apiClient.put('/auth/change-password', {
      currentPassword,
      newPassword,
    });
  }

  /**
   * Réinitialiser le mot de passe (demande)
   */
  async requestPasswordReset(email: string): Promise<void> {
    await apiClient.post('/auth/forgot-password', { email });
  }

  /**
   * Réinitialiser le mot de passe (confirmation)
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    await apiClient.post('/auth/reset-password', {
      token,
      newPassword,
    });
  }

  /**
   * Enregistrer le token de notification push
   */
  async registerPushToken(token: string): Promise<void> {
    await apiClient.post('/users/me/push-token', { token });
  }

  /**
   * Delete le token de notification push
   */
  async removePushToken(): Promise<void> {
    await apiClient.delete('/users/me/push-token');
  }

  /**
   * Récupérer les préférences de notifications
   */
  async getNotificationSettings(): Promise<any> {
    const response = await apiClient.get('/users/me/notification-settings');
    return response.data || response;
  }

  /**
   * Mettre à jour les préférences de notifications
   */
  async updateNotificationSettings(settings: any): Promise<void> {
    await apiClient.put('/users/me/notification-settings', settings);
  }
}

export const authRepository = new AuthRepository();
