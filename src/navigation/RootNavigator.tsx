import React, { useEffect, useCallback } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { useAuth } from '@/contexts/AuthContext'; // Changé: utilise le context au lieu du hook direct
import { ActivityIndicator, View } from 'react-native';
import { authEvents } from '@/utils/authEvents';
import { NetworkErrorScreen } from '@/screens/error';

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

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
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1e293b' }}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  // Afficher l'écran d'erreur réseau si applicable
  if (hasNetworkError) {
    console.log('[RootNavigator] Showing network error screen');
    return <NetworkErrorScreen onRetry={stableRetry} onLogout={stableLogout} />;
  }

  console.log('[RootNavigator] Rendering navigation - isAuthenticated:', isAuthenticated);

  return (
    <NavigationContainer>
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
