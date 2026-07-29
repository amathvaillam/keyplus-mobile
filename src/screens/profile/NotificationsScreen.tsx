import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useNotifications } from '@/hooks/useNotifications';
import { useTranslation } from '@/hooks';

export const NotificationsScreen = () => {
  const navigation = useNavigation();
  const {
    settings,
    isLoading,
    hasPermission,
    toggleNotification,
    requestPermissions,
    scheduleNotification,
  } = useNotifications();
  const { t } = useTranslation();

  const handleToggle = async (type: keyof typeof settings, value: boolean) => {
    const success = await toggleNotification(type, value);

    if (!success && value) {
      showAlert(
        t('notifications.permissionDenied'),
        t('notifications.permissionMessage')
      );
    }
  };

  const handleRequestPermissions = async () => {
    const granted = await requestPermissions();

    if (granted) {
      showAlert(t('common.success'), t('notifications.enabled'));
    } else {
      showAlert(
        t('notifications.permissionDenied'),
        t('notifications.permissionMessage')
      );
    }
  };

  const sendTestNotification = async (type: string) => {
    const notifications = {
      invitation: {
        title: '🎉 Nouvelle invitation',
        body: 'Jean Dupont arrive demain à 14h30',
        data: { type: 'invitation', id: 'test-123' },
      },
      vehicle: {
        title: '🚗 Alerte véhicule',
        body: 'Votre véhicule ABC-123 a été détecté',
        data: { type: 'vehicle', id: 'test-456' },
      },
      parking: {
        title: '🅿️ Stationnement',
        body: 'Session de parking active sur la place P-42',
        data: { type: 'parking', id: 'test-789' },
      },
      security: {
        title: '🔒 Alerte sécurité',
        body: 'Nouvelle connexion détectée depuis un appareil inconnu',
        data: { type: 'security' },
      },
      general: {
        title: '📢 Information',
        body: 'Maintenance prévue ce weekend de 8h à 12h',
        data: { type: 'general' },
      },
    };

    const notif = notifications[type as keyof typeof notifications];
    if (notif) {
      const id = await scheduleNotification(notif.title, notif.body, notif.data);
      if (id) {
        showAlert(t('notifications.testSent'), t('notifications.testMessage'));
      }
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Info Card - Expo Go */}
          <View style={styles.expoGoAlert}>
            <Ionicons name="information-circle" size={28} color={colors.primary[500]} />
            <View style={styles.expoGoAlertContent}>
              <Text style={styles.expoGoAlertTitle}>Mode Démo - Expo Go</Text>
              <Text style={styles.expoGoAlertText}>
                Les notifications locales sont fonctionnelles. Utilisez les boutons "Tester" pour voir des exemples.
              </Text>
              {!hasPermission && (
                <TouchableOpacity
                  style={styles.miniPermissionButton}
                  onPress={handleRequestPermissions}
                >
                  <Text style={styles.miniPermissionButtonText}>Activer les permissions</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Section Invitations */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="people" size={20} color={colors.primary[500]} />
              <Text style={styles.sectionTitle}>Invitations</Text>
            </View>

            <View style={styles.card}>
              <View style={styles.settingItem}>
                <View style={styles.settingItemLeft}>
                  <View style={styles.settingItemIcon}>
                    <Ionicons name="mail" size={24} color={colors.primary[500]} />
                  </View>
                  <View style={styles.settingItemContent}>
                    <Text style={styles.settingItemTitle}>Nouvelles invitations</Text>
                    <Text style={styles.settingItemSubtitle}>
                      Recevoir une notification pour chaque nouvelle invitation
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings?.invitations ?? false}
                  onValueChange={(value) => handleToggle('invitations', value)}
                  trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
                  thumbColor={settings?.invitations ? colors.primary[500] : '#f4f3f4'}
                />
              </View>
              <TouchableOpacity
                style={styles.testButton}
                onPress={() => sendTestNotification('invitation')}
              >
                <Ionicons name="flash" size={16} color={colors.primary[500]} />
                <Text style={styles.testButtonText}>Tester</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Section Véhicules */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="car-sport" size={20} color={colors.primary[500]} />
              <Text style={styles.sectionTitle}>Véhicules</Text>
            </View>

            <View style={styles.card}>
              <View style={styles.settingItem}>
                <View style={styles.settingItemLeft}>
                  <View style={styles.settingItemIcon}>
                    <Ionicons name="warning" size={24} color={colors.primary[500]} />
                  </View>
                  <View style={styles.settingItemContent}>
                    <Text style={styles.settingItemTitle}>Alertes véhicules</Text>
                    <Text style={styles.settingItemSubtitle}>
                      Notifications pour les problèmes liés aux véhicules
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings?.vehicles ?? false}
                  onValueChange={(value) => handleToggle('vehicles', value)}
                  trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
                  thumbColor={settings?.vehicles ? colors.primary[500] : '#f4f3f4'}
                />
              </View>
              <TouchableOpacity
                style={styles.testButton}
                onPress={() => sendTestNotification('vehicle')}
              >
                <Ionicons name="flash" size={16} color={colors.primary[500]} />
                <Text style={styles.testButtonText}>Tester</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Section Parking */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="car" size={20} color={colors.primary[500]} />
              <Text style={styles.sectionTitle}>Parking</Text>
            </View>

            <View style={styles.card}>
              <View style={styles.settingItem}>
                <View style={styles.settingItemLeft}>
                  <View style={styles.settingItemIcon}>
                    <Ionicons name="time" size={24} color={colors.primary[500]} />
                  </View>
                  <View style={styles.settingItemContent}>
                    <Text style={styles.settingItemTitle}>Stationnement</Text>
                    <Text style={styles.settingItemSubtitle}>
                      Rappels et alertes liés au stationnement
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings?.parking ?? false}
                  onValueChange={(value) => handleToggle('parking', value)}
                  trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
                  thumbColor={settings?.parking ? colors.primary[500] : '#f4f3f4'}
                />
              </View>
              <TouchableOpacity
                style={styles.testButton}
                onPress={() => sendTestNotification('parking')}
              >
                <Ionicons name="flash" size={16} color={colors.primary[500]} />
                <Text style={styles.testButtonText}>Tester</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Section Security */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="shield-checkmark" size={20} color={colors.primary[500]} />
              <Text style={styles.sectionTitle}>Security</Text>
            </View>

            <View style={styles.card}>
              <View style={styles.settingItem}>
                <View style={styles.settingItemLeft}>
                  <View style={styles.settingItemIcon}>
                    <Ionicons name="alert-circle" size={24} color={colors.primary[500]} />
                  </View>
                  <View style={styles.settingItemContent}>
                    <Text style={styles.settingItemTitle}>Alertes de sécurité</Text>
                    <Text style={styles.settingItemSubtitle}>
                      Connexions et activités inhabituelles
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings?.security ?? false}
                  onValueChange={(value) => handleToggle('security', value)}
                  trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
                  thumbColor={settings?.security ? colors.primary[500] : '#f4f3f4'}
                />
              </View>
              <TouchableOpacity
                style={styles.testButton}
                onPress={() => sendTestNotification('security')}
              >
                <Ionicons name="flash" size={16} color={colors.primary[500]} />
                <Text style={styles.testButtonText}>Tester</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Section Général */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="notifications" size={20} color={colors.primary[500]} />
              <Text style={styles.sectionTitle}>Général</Text>
            </View>

            <View style={styles.card}>
              <View style={styles.settingItem}>
                <View style={styles.settingItemLeft}>
                  <View style={styles.settingItemIcon}>
                    <Ionicons name="information-circle" size={24} color={colors.primary[500]} />
                  </View>
                  <View style={styles.settingItemContent}>
                    <Text style={styles.settingItemTitle}>Informations générales</Text>
                    <Text style={styles.settingItemSubtitle}>
                      Mises à jour et actualités de l'application
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings?.general ?? false}
                  onValueChange={(value) => handleToggle('general', value)}
                  trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
                  thumbColor={settings?.general ? colors.primary[500] : '#f4f3f4'}
                />
              </View>
              <TouchableOpacity
                style={styles.testButton}
                onPress={() => sendTestNotification('general')}
              >
                <Ionicons name="flash" size={16} color={colors.primary[500]} />
                <Text style={styles.testButtonText}>Tester</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Info Card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={24} color={colors.primary[500]} />
            <Text style={styles.infoText}>
              Vous pouvez à tout moment modifier vos préférences de notifications. Les notifications
              vous aident à rester informé des événements importants.
            </Text>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[100],
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },
  expoGoAlert: {
    flexDirection: 'row',
    backgroundColor: colors.primary[50],
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary[200],
    alignItems: 'flex-start',
  },
  expoGoAlertContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  expoGoAlertTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary[700],
    marginBottom: spacing.xs,
  },
  expoGoAlertText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[600],
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  miniPermissionButton: {
    backgroundColor: colors.primary[500],
    borderRadius: 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
  },
  miniPermissionButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: '#ffffff',
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[50],
    borderRadius: 12,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary[200],
  },
  testButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary[600],
    marginLeft: spacing.xs,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginLeft: spacing.sm,
    letterSpacing: 0.3,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.md,
  },
  settingItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  settingItemContent: {
    flex: 1,
  },
  settingItemTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  settingItemSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: colors.primary[50],
    borderRadius: 16,
    padding: spacing.lg,
    alignItems: 'flex-start',
    marginTop: spacing.md,
  },
  infoText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 20,
    marginLeft: spacing.md,
  },
  bottomSpacer: {
    height: spacing.xl,
  },
});
