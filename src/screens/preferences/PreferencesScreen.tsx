import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useTranslation } from '@/hooks';
import { showAlert } from '@/utils/alert';

export const PreferencesScreen = () => {
  const navigation = useNavigation();
  const { t, currentLanguage, changeLanguage } = useTranslation();

  const [darkModeEnabled, setDarkModeEnabled] = useState(false);

  const handleDarkModeToggle = (value: boolean) => {
    setDarkModeEnabled(false);
    showAlert(t('common.info'), t('preferences.darkModeComingSoon'));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <LinearGradient
          colors={['#1B3A5C', '#234B73', '#2C5C8A']}
          style={styles.gradientHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{t('preferences.title')}</Text>
            <View style={styles.headerPlaceholder} />
          </View>
        </LinearGradient>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Notification Settings Card */}
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Notifications' as never)}
          >
            <View style={styles.cardRow}>
              <View style={styles.iconCircle}>
                <Ionicons name="notifications-outline" size={24} color={colors.primary[500]} />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>
                  {t('preferences.notificationSettings')}
                </Text>
                <Text style={styles.cardDesc}>
                  {t('preferences.notificationSettingsDesc')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.neutral[400]} />
            </View>
          </TouchableOpacity>

          {/* Language Card */}
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.iconCircle}>
                <Ionicons name="language-outline" size={24} color={colors.primary[500]} />
              </View>
              <View style={styles.cardContent}>
                <View style={styles.languageTitleRow}>
                  <Text style={styles.cardTitle}>
                    {t('preferences.language')}
                  </Text>
                  <View style={styles.languageBadge}>
                    <Text style={styles.languageBadgeText}>
                      {currentLanguage.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={styles.cardDesc}>
                  {t('preferences.languageDesc')}
                </Text>
              </View>
            </View>
            <View style={styles.languageButtonsRow}>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  currentLanguage === 'en' && styles.languageButtonActive,
                ]}
                onPress={() => changeLanguage('en')}
              >
                <Text
                  style={[
                    styles.languageButtonText,
                    currentLanguage === 'en' && styles.languageButtonTextActive,
                  ]}
                >
                  English
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  currentLanguage === 'fr' && styles.languageButtonActive,
                ]}
                onPress={() => changeLanguage('fr')}
              >
                <Text
                  style={[
                    styles.languageButtonText,
                    currentLanguage === 'fr' && styles.languageButtonTextActive,
                  ]}
                >
                  Fran\u00e7ais
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Dark Mode Card */}
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.iconCircle}>
                <Ionicons name="moon-outline" size={24} color={colors.primary[500]} />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>
                  {t('preferences.darkMode')}
                </Text>
                <Text style={styles.cardDesc}>
                  {t('preferences.darkModeDesc')}
                </Text>
              </View>
              <Switch
                value={darkModeEnabled}
                onValueChange={handleDarkModeToggle}
                trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
                thumbColor={darkModeEnabled ? colors.primary[500] : '#f4f3f4'}
              />
            </View>
          </View>

          {/* Privacy Settings Card */}
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => showAlert(t('common.info'), t('preferences.privacyComingSoon'))}
          >
            <View style={styles.cardRow}>
              <View style={styles.iconCircle}>
                <Ionicons name="shield-outline" size={24} color={colors.primary[500]} />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>
                  {t('preferences.privacy')}
                </Text>
                <Text style={styles.cardDesc}>
                  {t('preferences.privacyDesc')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.neutral[400]} />
            </View>
          </TouchableOpacity>

          <View style={{ height: spacing.xl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1B3A5C',
  },
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },

  // Header
  gradientHeader: {
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  headerPlaceholder: {
    width: 40,
  },

  // Content
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },

  // Card
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  cardContent: {
    flex: 1,
    marginRight: spacing.sm,
  },
  cardTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  cardDesc: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.regular,
    color: colors.neutral[500],
  },

  // Language
  languageTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs / 2,
  },
  languageBadge: {
    backgroundColor: colors.primary[500],
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: spacing.sm,
  },
  languageBadgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  languageButtonsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingLeft: 60,
  },
  languageButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.neutral[100],
    borderWidth: 1.5,
    borderColor: colors.neutral[200],
  },
  languageButtonActive: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  languageButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  languageButtonTextActive: {
    color: '#FFFFFF',
  },
});
