import React, { useEffect, useRef, useState, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Platform, useWindowDimensions, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import { Ionicons } from '@expo/vector-icons';
import * as Font from 'expo-font';
import { RootNavigator } from './src/navigation';
import { AuthProvider } from './src/contexts/AuthContext';
import { loadSavedLanguage } from './src/i18n';
import { ToastManager, ToastManagerRef, setToastManagerRef } from './src/components/common/ToastManager';

// Conditional imports for native-only modules
let Notifications: any = null;
if (Platform.OS !== 'web') {
  Notifications = require('expo-notifications');
}

// Empêcher le splash screen de se cacher automatiquement (natif uniquement)
if (Platform.OS !== 'web') {
  SplashScreen.preventAutoHideAsync();
}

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

// Configuration du comportement des notifications (natif uniquement)
if (Platform.OS !== 'web' && Notifications) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);
  const notificationListener = useRef<any>();
  const responseListener = useRef<any>();
  const toastRef = useRef<ToastManagerRef>(null);

  useEffect(() => {
    async function prepare() {
      try {
        // Charger les polices d'icônes
        await Font.loadAsync({
          ...Ionicons.font,
        });

        // Charger la langue sauvegardée
        await loadSavedLanguage();

        // Enregistrer le Service Worker sur web
        if (Platform.OS === 'web') {
          const { registerServiceWorker } = require('./src/utils/registerServiceWorker');
          registerServiceWorker();
        }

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
    if (appIsReady && Platform.OS !== 'web') {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  useEffect(() => {
    if (!appIsReady) return;

    // Notification listeners only on native
    if (Platform.OS !== 'web' && Notifications) {
      // Listener pour les notifications reçues (quand l'app est au premier plan)
      notificationListener.current = Notifications.addNotificationReceivedListener((notification: any) => {
        console.log('Notification reçue:', notification);
      });

      // Listener pour quand l'utilisateur touche une notification
      responseListener.current = Notifications.addNotificationResponseReceivedListener((response: any) => {
        console.log('Notification touchée:', response);
        const data = response.notification.request.content.data;

        if (data?.type === 'invitation') {
          console.log('Navigate to invitations:', data.invitationId);
        } else if (data?.type === 'vehicle') {
          console.log('Navigate to vehicles:', data.vehicleId);
        } else if (data?.type === 'parking') {
          console.log('Navigate to parking:', data.parkingSpotId);
        }
      });

      return () => {
        if (notificationListener.current) {
          notificationListener.current.remove();
        }
        if (responseListener.current) {
          responseListener.current.remove();
        }
      };
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  const content = (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SafeAreaProvider>
            <RootNavigator />
            <StatusBar style="auto" />
          </SafeAreaProvider>
        </AuthProvider>
      </QueryClientProvider>
      <ToastManager ref={(r) => { toastRef.current = r; setToastManagerRef(r); }} />
    </View>
  );

  // On web, render full width - same content, no wrapper constraint
  if (Platform.OS === 'web') {
    return (
      <View style={{ height: '100%' as any, width: '100%' }}>
        {content}
      </View>
    );
  }

  return content;
}
