import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Switch,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useBiometric, useTranslation } from '@/hooks';

export const SecurityScreen = () => {
  const navigation = useNavigation();
  const {
    isAvailable,
    isEnabled,
    isLoading,
    biometricType,
    toggleBiometric,
  } = useBiometric();
  const { t } = useTranslation();

  const handleChangePassword = () => {
    navigation.navigate('ChangePassword' as never);
  };

  const handleToggleBiometric = async (value: boolean) => {
    const result = await toggleBiometric(value);

    if (!result.success) {
      showAlert(t('common.error'), result.error || t('profile.settingError'));
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Security</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Section Mot de passe */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="lock-closed" size={20} color={colors.primary[500]} />
              <Text style={styles.sectionTitle}>Mot de passe</Text>
            </View>

            <View style={styles.card}>
              <TouchableOpacity style={styles.menuItem} onPress={handleChangePassword}>
                <View style={styles.menuItemIcon}>
                  <Ionicons name="key-outline" size={24} color={colors.primary[500]} />
                </View>
                <View style={styles.menuItemContent}>
                  <Text style={styles.menuItemTitle}>Change password</Text>
                  <Text style={styles.menuItemSubtitle}>Modifiez votre mot de passe</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.neutral[400]} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Section Authentification */}
          {!isLoading && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="finger-print" size={20} color={colors.primary[500]} />
                <Text style={styles.sectionTitle}>Authentification</Text>
              </View>

              <View style={styles.card}>
                <View style={styles.settingItem}>
                  <View style={styles.settingItemLeft}>
                    <View style={styles.settingItemIcon}>
                      <Ionicons name="finger-print" size={24} color={colors.primary[500]} />
                    </View>
                    <View style={styles.settingItemContent}>
                      <Text style={styles.settingItemTitle}>Biométrie</Text>
                      <Text style={styles.settingItemSubtitle}>
                        {isAvailable ? biometricType : 'Non disponible sur cet appareil'}
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={isEnabled}
                    onValueChange={handleToggleBiometric}
                    trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
                    thumbColor={isEnabled ? colors.primary[500] : '#f4f3f4'}
                    disabled={!isAvailable}
                  />
                </View>
              </View>
            </View>
          )}

          {/* Info Card */}
          <View style={styles.infoCard}>
            <Ionicons name="shield-checkmark" size={24} color={colors.primary[500]} />
            <Text style={styles.infoText}>
              {isAvailable && !isEnabled
                ? 'Votre sécurité est notre priorité. Activez l\'authentification biométrique pour une protection optimale de votre compte.'
                : isEnabled
                ? 'L\'authentification biométrique est activée. Votre compte est protégé.'
                : 'Changez régulièrement votre mot de passe pour maintenir la sécurité de votre compte.'}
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
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  menuItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  menuItemContent: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  menuItemSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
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
