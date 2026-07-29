import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { showAlert } from '../utils/alert';
import { storageService } from '../services/storage.service';
import { ApiResponse, ApiError } from '../types/api.types';
import { authEvents } from '../utils/authEvents';
import { t } from '../i18n';

// Configuration de l'API
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
const API_TIMEOUT = 10000;

/**
 * Client API avec interceptors pour JWT
 */
class ApiClient {
  private client: AxiosInstance;
  private isLoggingOut: boolean = false;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Set logout in progress flag
   */
  setLoggingOut(value: boolean) {
    this.isLoggingOut = value;
  }

  /**
   * Configuration des interceptors
   */
  private setupInterceptors(): void {
    // Request interceptor - Add JWT token
    this.client.interceptors.request.use(
      async (config) => {
        const token = await storageService.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - Handle 401 errors
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest: any = error.config;

        // If 401 error and not in voluntary logout
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          // Check if logout in progress... si c'est une requête logout/profile/push-token/login
          const isLogoutRequest = originalRequest.url?.includes('/auth/logout');
          const isProfileRequest = originalRequest.url?.includes('/auth/profile');
          const isPushTokenRequest = originalRequest.url?.includes('/push-token');
          const isLoginRequest = originalRequest.url?.includes('/auth/login');

          // Ne pas émettre d'événement si :
          // - On est en cours de logout volontaire
          // - C'est une requête logout
          // - C'est une requête login (échec de connexion, pas une session expirée)
          // - C'est une requête profile pendant un logout (évite la boucle)
          // - C'est une requête push-token pendant un logout (le token peut être expiré)
          if (!this.isLoggingOut && !isLogoutRequest && !isPushTokenRequest && !isLoginRequest) {
            // Pour les requêtes profile, émettre l'événement une seule fois
            if (!isProfileRequest || !originalRequest._sessionExpiredEmitted) {
              // Marquer que l'événement a été émis pour cette requête
              if (isProfileRequest) {
                originalRequest._sessionExpiredEmitted = true;
              }

              // Émettre l'événement de session expirée pour déclencher le logout
              authEvents.emitSessionExpired();

              // Afficher le message d'expiration de session
              showAlert(
                t('auth.sessionExpired'),
                t('auth.sessionExpiredMessage'),
                [{ text: t('common.ok') }],
                { cancelable: false }
              );
            }
          }

          // Retourner l'erreur pour que l'app redirige vers le login
          return Promise.reject(this.normalizeError(error));
        }

        return Promise.reject(this.normalizeError(error));
      }
    );
  }


  /**
   * Get user-friendly message based on HTTP status code
   */
  private getHttpStatusMessage(status: number): string {
    switch (status) {
      case 400: return t('common.badRequest');
      case 401: return t('auth.incorrectCredentials');
      case 403: return t('common.forbidden');
      case 404: return t('common.notFound');
      case 500:
      case 502:
      case 503: return t('common.serverError');
      default: return t('common.unknownError');
    }
  }

  /**
   * Normalize API errors
   */
  private normalizeError(error: AxiosError): ApiError {
    if (error.response) {
      // Error de réponse du serveur
      const errorData: any = error.response.data;
      // Use API message if available, otherwise map HTTP status to user-friendly message
      const rawMsg = errorData?.error || errorData?.message;
      // Ensure message is always a string (API may return an object like {message, code, timestamp})
      const apiMessage = typeof rawMsg === 'string' ? rawMsg : rawMsg?.message || rawMsg?.error;
      return {
        code: errorData?.code || 'SERVER_ERROR',
        message: (typeof apiMessage === 'string' ? apiMessage : null) || this.getHttpStatusMessage(error.response.status),
        statusCode: error.response.status,
        details: errorData?.details,
      };
    } else if (error.request) {
      // Pas de réponse du serveur
      return {
        code: 'NETWORK_ERROR',
        message: t('common.networkError'),
        details: error.message,
      };
    } else {
      // Error de configuration
      return {
        code: 'CLIENT_ERROR',
        message: t('common.unknownError'),
      };
    }
  }

  /**
   * GET request
   */
  async get<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.get<ApiResponse<T>>(url, config);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * POST request
   */
  async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.post<ApiResponse<T>>(url, data, config);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * PUT request
   */
  async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.put<ApiResponse<T>>(url, data, config);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * PATCH request
   */
  async patch<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.patch<ApiResponse<T>>(url, data, config);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * DELETE request
   */
  async delete<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.delete<ApiResponse<T>>(url, config);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
