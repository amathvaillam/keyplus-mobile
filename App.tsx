import React, { useEffect, useRef, useState, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { Ionicons } from '@expo/vector-icons';
import * as Font from 'expo-font';
import { RootNavigator } from './src/navigation';
import { AuthProvider } from './src/contexts/AuthContext';
import { loadSavedLanguage } from './src/i18n';

// Empêcher le splash screen de se cacher automatiquement
SplashScreen.preventAutoHideAsync();

// Configuration du QueryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchInterval: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Configuration du comportement des notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    async function prepare() {
      try {
        // Charger les polices d'icônes
        await Font.loadAsync({
          ...Ionicons.font,
        });

        // Charger la langue sauvegardée
        await loadSavedLanguage();

        // Désactiver explicitement les updates Expo en mode développement
        if (__DEV__) {
          console.log('Running in development mode - Updates disabled');
        }
      } catch (e) {
        console.warn('Error loading fonts:', e);
      } finally {
        setAppIsReady(true);
      }
    }

    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  useEffect(() => {
    if (!appIsReady) return;

    // Listener pour les notifications reçues (quand l'app est au premier plan)
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('📬 Notification reçue:', notification);
      // La notification s'affichera automatiquement selon la config ci-dessus
    });

    // Listener pour quand l'utilisateur touche une notification
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('👆 Notification touchée:', response);
      const data = response.notification.request.content.data;

      // Ici, tu peux naviguer vers un écran spécifique selon le type de notification
      if (data?.type === 'invitation') {
        // Navigation vers l'écran des invitations
        console.log('Navigate to invitations:', data.invitationId);
      } else if (data?.type === 'vehicle') {
        // Navigation vers l'écran des véhicules
        console.log('Navigate to vehicles:', data.vehicleId);
      } else if (data?.type === 'parking') {
        // Navigation vers l'écran du parking
        console.log('Navigate to parking:', data.parkingSpotId);
      }
    });

    return () => {
      // Cleanup des listeners
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SafeAreaProvider>
            <RootNavigator />
            <StatusBar style="auto" />
          </SafeAreaProvider>
        </AuthProvider>
      </QueryClientProvider>
    </View>
  );
}
