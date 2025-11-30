import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme';

interface NetworkErrorScreenProps {
  onRetry: () => void;
  onLogout: () => void;
}

export const NetworkErrorScreen: React.FC<NetworkErrorScreenProps> = ({ onRetry, onLogout }) => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Icon */}
        <Ionicons name="cloud-offline-outline" size={80} color={colors.error[500]} />

        {/* Title */}
        <Text style={styles.title}>Impossible de contacter le serveur</Text>

        {/* Description */}
        <Text style={styles.description}>
          Vérifiez votre connexion internet ou assurez-vous que le serveur est démarré.
        </Text>

        {/* Retry Button */}
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Ionicons name="reload" size={20} color={colors.white} />
          <Text style={styles.retryButtonText}>Réessayer</Text>
        </TouchableOpacity>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
          <Text style={styles.logoutButtonText}>Se déconnecter</Text>
        </TouchableOpacity>

        {/* Help text */}
        <View style={styles.helpBox}>
          <Ionicons name="information-circle-outline" size={20} color={colors.primary[600]} />
          <Text style={styles.helpText}>
            Si le problème persiste, vérifiez que le port 3001 est bien redirigé avec adb reverse.
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    alignItems: 'center',
    maxWidth: 400,
    width: '100%',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.neutral[900],
    marginTop: 24,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: colors.neutral[600],
    marginTop: 12,
    textAlign: 'center',
    lineHeight: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[600],
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginTop: 32,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  retryButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  logoutButton: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  logoutButtonText: {
    color: colors.neutral[600],
    fontSize: 14,
    fontWeight: '500',
  },
  helpBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.primary[50],
    padding: 16,
    borderRadius: 12,
    marginTop: 32,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary[500],
  },
  helpText: {
    flex: 1,
    fontSize: 13,
    color: colors.primary[700],
    marginLeft: 12,
    lineHeight: 20,
  },
});
