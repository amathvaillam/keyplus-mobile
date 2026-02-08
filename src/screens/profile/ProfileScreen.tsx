import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useAuth, useTranslation } from '@/hooks';

export const ProfileScreen = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuth();
  const { t } = useTranslation();

  const firstName = user?.firstName || user?.name || t('profile.user');
  const lastName = user?.lastName || '';
  const fullName = lastName ? `${firstName} ${lastName}` : firstName;
  const unitInfo = user?.unitNumber ? `${user.unitNumber} - Parkview Apartments` : '';
  const initials = `${firstName.charAt(0)}${lastName.charAt(0) || ''}`.toUpperCase();

  const handleLogout = () => {
    showAlert(
      t('profile.logout'),
      t('profile.logoutConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('profile.logout'),
          style: 'destructive',
          onPress: () => logout(),
        },
      ]
    );
  };

  const menuItems = [
    {
      icon: 'person-outline' as const,
      title: t('profile.myInformation'),
      onPress: () => navigation.navigate('PersonalInfo' as never),
    },
    {
      icon: 'home-outline' as const,
      title: t('profile.myUnitMembers'),
      onPress: () => navigation.navigate('UnitInfo' as never),
    },
    {
      icon: 'car-outline' as const,
      title: t('profile.myVehicles'),
      onPress: () => navigation.navigate('VehiclesList' as never),
    },
    {
      icon: 'document-text-outline' as const,
      title: t('profile.myDocuments'),
      onPress: () => navigation.navigate('Documents' as never),
    },
    {
      icon: 'receipt-outline' as const,
      title: t('profile.invoicesBilling'),
      onPress: () => navigation.navigate('Invoices' as never),
    },
    {
      icon: 'settings-outline' as const,
      title: t('profile.appSettings'),
      onPress: () => navigation.navigate('Preferences' as never),
    },
    {
      icon: 'notifications-outline' as const,
      title: t('profile.manageNotifications'),
      onPress: () => navigation.navigate('Notifications' as never),
    },
    {
      icon: 'key-outline' as const,
      title: t('profile.accessCodes'),
      onPress: () => showAlert(t('common.info'), t('common.comingSoon')),
    },
    {
      icon: 'help-circle-outline' as const,
      title: t('profile.helpSupport'),
      onPress: () => navigation.navigate('HelpSupport' as never),
    },
    {
      icon: 'shield-outline' as const,
      title: t('profile.legalPrivacy'),
      onPress: () => showAlert(t('common.info'), t('common.comingSoon')),
    },
  ];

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
          <Text style={styles.headerTitle}>{t('profile.title')}</Text>

          <View style={styles.profileSection}>
            {/* Avatar */}
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>

            {/* Name + Unit + Badge */}
            <View style={styles.profileInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.profileName}>{fullName}</Text>
                <TouchableOpacity onPress={() => navigation.navigate('PersonalInfo' as never)}>
                  <Text style={styles.editLink}>{t('profile.editProfile')}</Text>
                </TouchableOpacity>
              </View>
              {unitInfo ? <Text style={styles.unitText}>{unitInfo}</Text> : null}
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={14} color="#16A34A" />
                <Text style={styles.verifiedText}>{t('profile.verifiedResident')}</Text>
              </View>
            </View>
          </View>

          {/* View Activity History */}
          <TouchableOpacity
            style={styles.activityLink}
            onPress={() => showAlert(t('common.info'), t('common.comingSoon'))}
          >
            <Text style={styles.activityLinkText}>{t('profile.viewActivityHistory')}</Text>
          </TouchableOpacity>
        </LinearGradient>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Menu Items */}
          <View style={styles.menuCard}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.menuItem,
                  index === menuItems.length - 1 && styles.lastMenuItem,
                ]}
                onPress={item.onPress}
                activeOpacity={0.6}
              >
                <View style={styles.menuItemIcon}>
                  <Ionicons name={item.icon as any} size={22} color={colors.primary[500]} />
                </View>
                <Text style={styles.menuItemTitle}>{item.title}</Text>
                <Ionicons name="chevron-forward" size={20} color={colors.neutral[400]} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Logout */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color="#EF4444" />
            <Text style={styles.logoutText}>{t('profile.logout')}</Text>
          </TouchableOpacity>

          {/* App Info */}
          <View style={styles.appInfo}>
            <Text style={styles.appInfoText}>Residence Plus</Text>
            <Text style={styles.appInfoVersion}>Version 1.0.0</Text>
          </View>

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
  gradientHeader: {
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
    marginBottom: spacing.lg,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileName: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  editLink: {
    fontSize: typography.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: typography.fontWeight.medium,
  },
  unitText: {
    fontSize: typography.fontSize.xs,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  verifiedText: {
    fontSize: typography.fontSize.xs,
    color: '#A7F3D0',
    fontWeight: typography.fontWeight.semibold,
  },
  activityLink: {
    alignItems: 'center',
    marginTop: spacing.md,
  },
  activityLinkText: {
    fontSize: typography.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: typography.fontWeight.medium,
    textDecorationLine: 'underline',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingTop: 20,
  },
  menuCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: spacing.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[100],
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  menuItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  menuItemTitle: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    gap: 8,
  },
  logoutText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: '#EF4444',
  },
  appInfo: {
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  appInfoText: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[400],
    fontWeight: typography.fontWeight.medium,
  },
  appInfoVersion: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[300],
    marginTop: 2,
  },
});
