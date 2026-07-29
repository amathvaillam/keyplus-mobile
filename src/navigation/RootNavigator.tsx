import React, { useEffect, useCallback } from 'react';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { useAuth } from '@/contexts/AuthContext';
import { ActivityIndicator, View, Platform } from 'react-native';
import { authEvents } from '@/utils/authEvents';
import { NetworkErrorScreen } from '@/screens/error';

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['/'],
  config: {
    screens: {
      Auth: {
        path: 'auth',
        screens: {
          Login: 'login',
        },
      },
      Main: {
        path: '',
        screens: {
          Home: {
            path: '',
            screens: {
              HomeMain: '',
            },
          },
          Access: {
            path: 'access',
            screens: {
              AccessMain: '',
            },
          },
          Visitors: {
            path: 'visitors',
            screens: {
              InvitationsList: '',
              CreateInvitation: 'invite',
              InvitationDetails: ':id',
            },
          },
          Bookings: {
            path: 'bookings',
            screens: {
              BookingsMain: '',
            },
          },
          Profile: {
            path: 'profile',
            screens: {
              ProfileMain: '',
              PersonalInfo: 'personal-info',
              UnitInfo: 'unit-info',
              Security: 'security',
              ChangePassword: 'change-password',
              Notifications: 'notifications',
              VehiclesList: 'vehicles',
              AddVehicle: 'vehicles/add',
            },
          },
          SecurityCheck: {
            path: 'security-check',
            screens: {
              SecurityCheckMain: '',
            },
          },
        },
      },
    },
  },
};

export const RootNavigator = () => {
  const { isAuthenticated, isLoading, hasNetworkError, retryAuth, logout } = useAuth();

  console.log('[RootNavigator] Render - isAuthenticated:', isAuthenticated, 'isLoading:', isLoading, 'hasNetworkError:', hasNetworkError);

  // Stabiliser les fonctions pour éviter de recréer les listeners
  const stableLogout = useCallback(() => {
    console.log('[RootNavigator] stableLogout called');
    logout();
  }, []); // Pas de dépendance - la fonction est stable

  const stableRetry = useCallback(() => {
    console.log('[RootNavigator] stableRetry called');
    retryAuth();
  }, []); // Pas de dépendance - la fonction est stable

  // Écouter les événements d'expiration de session
  useEffect(() => {
    console.log('[RootNavigator] Setting up session expired listener');

    const handleSessionExpired = () => {
      console.log('[RootNavigator] Session expirée détectée - déconnexion automatique');
      stableLogout();
    };

    authEvents.onSessionExpired(handleSessionExpired);

    return () => {
      console.log('[RootNavigator] Cleaning up session expired listener');
      authEvents.removeSessionExpiredListener(handleSessionExpired);
    };
  }, [stableLogout]); // Dépendance stable

  // Afficher un loader pendant le chargement de l'état d'authentification
  if (isLoading) {
    console.log('[RootNavigator] Showing loading screen');
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
        <ActivityIndicator size="large" color="#1B3A5C" />
      </View>
    );
  }

  // Afficher l'écran d'erreur réseau si applicable
  if (hasNetworkError) {
    console.log('[RootNavigator] Showing network error screen');
    return <NetworkErrorScreen onRetry={stableRetry} onLogout={stableLogout} />;
  }

  console.log('[RootNavigator] Rendering navigation - isAuthenticated:', isAuthenticated);

  const webLinking = Platform.OS === 'web' ? {
    ...linking,
    prefixes: [typeof window !== 'undefined' ? window.location.origin : ''],
  } as LinkingOptions<RootStackParamList> : undefined;

  return (
    <NavigationContainer
      linking={webLinking}
      fallback={
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
          <ActivityIndicator size="large" color="#1B3A5C" />
        </View>
      }
      onReady={() => console.log('[RootNavigator] NavigationContainer ready')}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <Stack.Screen name="Main" component={MainNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
