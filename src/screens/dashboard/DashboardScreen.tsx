import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  SafeAreaView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useAuth, useInvitations, useTranslation } from '@/hooks';


const getGreetingKey = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'dashboard.goodMorning';
  if (hour < 18) return 'dashboard.goodAfternoon';
  return 'dashboard.goodEvening';
};

export const DashboardScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;
  const {
    activeInvitations,
    isLoading: loadingInvitations,
  } = useInvitations();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const firstName = user?.firstName || user?.name || t('dashboard.resident');

  // Helper: strip \n from translation text for desktop single-line display
  const dt = (key: string) => t(key).replace(/\n/g, ' ');

  // ─── Desktop Layout ───────────────────────────────────────────────────────
  if (isDesktop) {
    return (
      <SafeAreaView style={styles.safeAreaDesktop}>
        {/* Desktop Blue Header */}
        <LinearGradient
          colors={['#1B3A5C', '#234B73', '#2C5C8A']}
          style={styles.desktopHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <View style={styles.desktopHeaderRow}>
            <View style={styles.desktopHeaderLeft}>
              <Ionicons name="home-outline" size={28} color="rgba(255,255,255,0.9)" />
              <View>
                <Text style={styles.desktopHeaderTitle}>{t('nav.home')}</Text>
                <Text style={styles.desktopHeaderGreeting}>
                  {t(getGreetingKey())}, {firstName}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.desktopHeaderAvatar}
              onPress={() => navigation.navigate('Profile' as never)}
            >
              <Text style={styles.avatarInitial}>
                {firstName.charAt(0).toUpperCase()}
              </Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.desktopScrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.desktopContent}>

            {/* Quick Actions 2x2 Grid */}
            <View style={styles.desktopQuickGrid}>
              <TouchableOpacity
                style={styles.desktopQuickCard}
                onPress={() => navigation.navigate('Access' as never)}
                activeOpacity={0.7}
              >
                <View style={[styles.desktopQuickIcon, { backgroundColor: '#1B3A5C' }]}>
                  <Ionicons name="key" size={24} color="#FFFFFF" />
                </View>
                <Text style={styles.desktopQuickText}>{dt('dashboard.openGate')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.desktopQuickCard}
                onPress={() => navigation.navigate('Visitors' as never, { screen: 'CreateInvitation' } as never)}
                activeOpacity={0.7}
              >
                <View style={[styles.desktopQuickIcon, { backgroundColor: '#16A34A' }]}>
                  <Ionicons name="person-add" size={24} color="#FFFFFF" />
                </View>
                <Text style={styles.desktopQuickText}>{dt('dashboard.inviteVisitor')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.desktopQuickCard}
                onPress={() => navigation.navigate('Bookings' as never)}
                activeOpacity={0.7}
              >
                <View style={[styles.desktopQuickIcon, { backgroundColor: '#E8792B' }]}>
                  <Ionicons name="calendar" size={24} color="#FFFFFF" />
                </View>
                <Text style={styles.desktopQuickText}>{dt('dashboard.bookAmenity')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.desktopQuickCard}
                onPress={() => navigation.navigate('Requests' as never, { screen: 'CreateRequest' } as never)}
                activeOpacity={0.7}
              >
                <View style={[styles.desktopQuickIcon, { backgroundColor: '#EF4444' }]}>
                  <Ionicons name="document-text" size={24} color="#FFFFFF" />
                </View>
                <Text style={styles.desktopQuickText}>{dt('dashboard.createRequest')}</Text>
              </TouchableOpacity>
            </View>

            {/* Side-by-side: Active Visitor + Upcoming Booking */}
            <View style={styles.desktopRow}>
              {/* Active Visitor */}
              <View style={[styles.widgetCard, styles.desktopHalfCard]}>
                <View style={styles.widgetHeader}>
                  <Text style={styles.widgetTitleAccent}>{t('dashboard.activeVisitor')}</Text>
                </View>
                {loadingInvitations && !refreshing ? (
                  <ActivityIndicator size="small" color={colors.primary[500]} style={{ paddingVertical: 12 }} />
                ) : activeInvitations.length > 0 ? (
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Visitors' as never, {
                      screen: 'InvitationDetails',
                      params: { id: activeInvitations[0].id }
                    } as never)}
                  >
                    <View style={styles.visitorItem}>
                      <View style={styles.visitorAvatar}>
                        <Text style={styles.visitorAvatarText}>
                          {activeInvitations[0].visitorName?.charAt(0)?.toUpperCase() || 'V'}
                        </Text>
                      </View>
                      <View style={styles.visitorInfo}>
                        <Text style={styles.visitorName}>{activeInvitations[0].visitorName}</Text>
                        <View style={styles.visitorStatusRow}>
                          <View style={styles.statusBadge}>
                            <View style={styles.statusDotWhite} />
                            <Text style={styles.statusBadgeText}>{t('dashboard.arrived')}</Text>
                          </View>
                        </View>
                        <Text style={styles.visitorPassType}>
                          {t('dashboard.guestPass')} - {t('dashboard.ends')} {activeInvitations[0].visitTimeEnd || '9:30 PM'}
                        </Text>
                      </View>
                    </View>
                    {activeInvitations[0].vehiclePlateNumber && (
                      <View style={styles.plateBadgeRow}>
                        <View style={styles.plateBadge}>
                          <Ionicons name="car" size={12} color="#FFFFFF" />
                          <Text style={styles.plateBadgeText}>{activeInvitations[0].vehiclePlateNumber}</Text>
                        </View>
                      </View>
                    )}
                    <TouchableOpacity style={styles.viewDetailsBtn}>
                      <Text style={styles.viewDetailsLink}>{t('dashboard.viewDetails')} &gt;</Text>
                    </TouchableOpacity>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.emptyWidget}>
                    <Ionicons name="people-outline" size={28} color={colors.neutral[300]} />
                    <Text style={styles.emptyWidgetText}>{t('dashboard.noActiveVisitors')}</Text>
                  </View>
                )}
              </View>

              {/* Upcoming Booking */}
              <View style={[styles.widgetCard, styles.desktopHalfCard]}>
                <View style={styles.widgetHeader}>
                  <Text style={styles.widgetTitleAccent}>{t('dashboard.nextBooking')}</Text>
                </View>
                <View style={styles.bookingItem}>
                  <View style={styles.bookingIconContainer}>
                    <Ionicons name="fitness" size={20} color={colors.primary[500]} />
                  </View>
                  <View style={styles.bookingInfo}>
                    <Text style={styles.bookingName}>{t('dashboard.gymSession')}</Text>
                    <Text style={styles.bookingTime}>{t('dashboard.gymTime')}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.viewDetailsBtn}
                  onPress={() => navigation.navigate('Bookings' as never)}
                >
                  <Text style={styles.viewDetailsLink}>{t('dashboard.viewDetails')} &gt;</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Open Request */}
            <View style={styles.widgetCard}>
              <View style={styles.widgetHeader}>
                <Text style={styles.widgetTitle}>{t('dashboard.openRequest')}</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Requests' as never)}>
                  <Text style={styles.viewAllLink}>{t('dashboard.track')} &gt;</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.requestItem}>
                <View style={[styles.requestIconContainer, { backgroundColor: '#FEF3E2' }]}>
                  <Ionicons name="construct" size={18} color="#E8792B" />
                </View>
                <View style={styles.requestInfo}>
                  <Text style={styles.requestTitle}>{t('dashboard.leakingPipe')}</Text>
                  <Text style={styles.requestMeta}>{t('dashboard.urgentRepair')}</Text>
                  <View style={styles.requestPriority}>
                    <View style={[styles.priorityDot, { backgroundColor: '#EF4444' }]} />
                    <Text style={styles.priorityText}>{t('dashboard.highPriority')}</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.trackButton} onPress={() => navigation.navigate('Requests' as never)}>
                  <Text style={styles.trackButtonText}>{t('dashboard.track')}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Announcements */}
            <View style={styles.widgetCard}>
              <View style={styles.widgetHeader}>
                <Text style={styles.widgetTitle}>{t('dashboard.announcements')}</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Hub' as never)}>
                  <Text style={styles.viewAllLink}>{t('dashboard.viewAll')} &gt;</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.announcementItem}>
                <Ionicons name="megaphone" size={16} color={colors.secondary[500]} style={{ marginRight: 12, marginTop: 2 }} />
                <View style={styles.announcementInfo}>
                  <Text style={styles.announcementTitle}>{t('dashboard.poolCleaning')}</Text>
                  <Text style={styles.announcementText}>{t('dashboard.poolCleaningTime')}</Text>
                </View>
              </View>
              <View style={[styles.announcementItem, { borderBottomWidth: 0 }]}>
                <Ionicons name="megaphone" size={16} color={colors.secondary[500]} style={{ marginRight: 12, marginTop: 2 }} />
                <View style={styles.announcementInfo}>
                  <Text style={styles.announcementTitle}>{t('dashboard.maintenanceUpdate')}</Text>
                  <Text style={styles.announcementText}>{t('dashboard.waterShutdown')}</Text>
                </View>
              </View>
            </View>

            <View style={{ height: spacing.lg }} />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ─── Mobile Layout ────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Blue Gradient Header */}
        <LinearGradient
          colors={['#2E6DB4', '#6BA3E0', '#D6E8F7']}
          style={styles.gradientHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          {/* Greeting Row */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={styles.greetingRow}>
                <Ionicons name="home-outline" size={20} color="rgba(255,255,255,0.9)" />
                <Text style={styles.greeting}>{t(getGreetingKey())},</Text>
              </View>
              <Text style={styles.userName}>{firstName}</Text>
            </View>
            <TouchableOpacity
              style={styles.profileAvatar}
              onPress={() => navigation.navigate('Profile' as never)}
            >
              <Text style={styles.avatarInitial}>
                {firstName.charAt(0).toUpperCase()}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Quick Actions Grid */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.quickActionCard, { backgroundColor: '#EFF6FF', borderLeftColor: '#1B3A5C' }]}
              onPress={() => navigation.navigate('Access' as never)}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#1B3A5C' }]}>
                <Ionicons name="key" size={20} color="#FFFFFF" />
              </View>
              <Text style={[styles.quickActionText, { color: '#1B3A5C' }]}>{t('dashboard.openGate')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionCard, { backgroundColor: '#ECFDF5', borderLeftColor: '#16A34A' }]}
              onPress={() => navigation.navigate('Visitors' as never, { screen: 'CreateInvitation' } as never)}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#16A34A' }]}>
                <Ionicons name="person-add" size={20} color="#FFFFFF" />
              </View>
              <Text style={[styles.quickActionText, { color: '#15803D' }]}>{t('dashboard.inviteVisitor')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionCard, { backgroundColor: '#FFF7ED', borderLeftColor: '#E8792B' }]}
              onPress={() => navigation.navigate('Bookings' as never)}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#E8792B' }]}>
                <Ionicons name="calendar" size={20} color="#FFFFFF" />
              </View>
              <Text style={[styles.quickActionText, { color: '#C2410C' }]}>{t('dashboard.bookAmenity')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionCard, { backgroundColor: '#FEF2F2', borderLeftColor: '#EF4444' }]}
              onPress={() => navigation.navigate('Requests' as never, { screen: 'CreateRequest' } as never)}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#EF4444' }]}>
                <Ionicons name="document-text" size={20} color="#FFFFFF" />
              </View>
              <Text style={[styles.quickActionText, { color: '#DC2626' }]}>{t('dashboard.createRequest')}</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Scrollable Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {/* Next Booking */}
          <View style={styles.widgetCard}>
            <View style={styles.widgetHeader}>
              <Text style={styles.widgetTitle}>{t('dashboard.nextBooking')}</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Bookings' as never)}>
                <Text style={styles.viewAllLink}>{t('dashboard.viewAll')} &gt;</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.bookingItem}>
              <View style={styles.bookingIconContainer}>
                <Ionicons name="fitness-outline" size={20} color={colors.primary[500]} />
              </View>
              <View style={styles.bookingInfo}>
                <Text style={styles.bookingName}>{t('dashboard.gymSession')}</Text>
                <Text style={styles.bookingTime}>{t('dashboard.gymTime')}</Text>
              </View>
              <TouchableOpacity>
                <Text style={styles.viewDetailsLink}>{t('dashboard.viewDetails')} &gt;</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Active Visitor */}
          <View style={styles.widgetCard}>
            <View style={styles.widgetHeader}>
              <Text style={styles.widgetTitle}>{t('dashboard.activeVisitor')}</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Visitors' as never)}>
                <Text style={styles.viewAllLink}>{t('dashboard.viewAll')} &gt;</Text>
              </TouchableOpacity>
            </View>
            {loadingInvitations && !refreshing ? (
              <ActivityIndicator size="small" color={colors.primary[500]} style={{ paddingVertical: 12 }} />
            ) : activeInvitations.length > 0 ? (
              <TouchableOpacity
                style={styles.visitorItem}
                onPress={() => navigation.navigate('Visitors' as never, {
                  screen: 'InvitationDetails',
                  params: { id: activeInvitations[0].id }
                } as never)}
              >
                <View style={styles.visitorAvatar}>
                  <Text style={styles.visitorAvatarText}>
                    {activeInvitations[0].visitorName?.charAt(0)?.toUpperCase() || 'V'}
                  </Text>
                </View>
                <View style={styles.visitorInfo}>
                  <View style={styles.visitorNameRow}>
                    <Text style={styles.visitorName}>{activeInvitations[0].visitorName}</Text>
                    {activeInvitations[0].vehiclePlateNumber && (
                      <View style={styles.plateBadge}>
                        <Ionicons name="car" size={10} color="#FFFFFF" />
                        <Text style={styles.plateBadgeText}>{activeInvitations[0].vehiclePlateNumber}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.visitorStatusRow}>
                    <View style={styles.statusBadge}>
                      <View style={styles.statusDotWhite} />
                      <Text style={styles.statusBadgeText}>{t('dashboard.arrived')}</Text>
                    </View>
                  </View>
                  <Text style={styles.visitorPassType}>
                    {t('dashboard.guestPass')} - {t('dashboard.ends')} {activeInvitations[0].visitTimeEnd || '9:30 PM'}
                  </Text>
                </View>
                <Text style={styles.viewDetailsLink}>{t('dashboard.viewDetails')} &gt;</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.emptyWidget}>
                <Ionicons name="people-outline" size={28} color={colors.neutral[300]} />
                <Text style={styles.emptyWidgetText}>{t('dashboard.noActiveVisitors')}</Text>
              </View>
            )}
          </View>

          {/* Open Request */}
          <View style={styles.widgetCard}>
            <View style={styles.widgetHeader}>
              <Text style={styles.widgetTitle}>{t('dashboard.openRequest')}</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Requests' as never)}>
                <Text style={styles.viewAllLink}>{t('dashboard.track')} &gt;</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.requestItem}>
              <View style={[styles.requestIconContainer, { backgroundColor: '#FEF3E2' }]}>
                <Ionicons name="construct-outline" size={18} color="#E8792B" />
              </View>
              <View style={styles.requestInfo}>
                <Text style={styles.requestTitle}>{t('dashboard.leakingPipe')}</Text>
                <Text style={styles.requestMeta}>{t('dashboard.urgentRepair')}</Text>
                <View style={styles.requestPriority}>
                  <View style={[styles.priorityDot, { backgroundColor: '#EF4444' }]} />
                  <Text style={styles.priorityText}>{t('dashboard.highPriority')}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.trackButton} onPress={() => navigation.navigate('Requests' as never)}>
                <Text style={styles.trackButtonText}>{t('dashboard.track')}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Announcements */}
          <View style={styles.widgetCard}>
            <View style={styles.widgetHeader}>
              <Text style={styles.widgetTitle}>{t('dashboard.announcements')}</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Hub' as never)}>
                <Text style={styles.viewAllLink}>{t('dashboard.viewAll')} &gt;</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.announcementItem} onPress={() => navigation.navigate('Hub' as never)} activeOpacity={0.7}>
              <View style={styles.announcementIconCircle}>
                <Ionicons name="megaphone-outline" size={16} color={colors.secondary[500]} />
              </View>
              <View style={styles.announcementInfo}>
                <Text style={styles.announcementTitle}>{t('dashboard.maintenanceUpdate')}</Text>
                <Text style={styles.announcementText}>{t('dashboard.waterShutdown')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.neutral[400]} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.announcementItem, { borderBottomWidth: 0 }]} onPress={() => navigation.navigate('Hub' as never)} activeOpacity={0.7}>
              <View style={styles.announcementIconCircle}>
                <Ionicons name="megaphone-outline" size={16} color={colors.secondary[500]} />
              </View>
              <View style={styles.announcementInfo}>
                <Text style={styles.announcementTitle}>{t('dashboard.poolCleaning')}</Text>
                <Text style={styles.announcementText}>{t('dashboard.poolCleaningTime')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.neutral[400]} />
            </TouchableOpacity>
          </View>

          <View style={{ height: spacing.lg }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // ─── Mobile Styles ──────────────────────────────────────────────────────
  safeArea: {
    flex: 1,
    backgroundColor: '#2E6DB4',
  },
  container: {
    flex: 1,
    backgroundColor: colors.background.surface,
  },
  gradientHeader: {
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLeft: {},
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  greeting: {
    fontSize: typography.fontSize.base,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: typography.fontWeight.medium,
  },
  userName: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
    marginTop: 2,
  },
  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  quickActionCard: {
    width: '47%' as any,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 6,
    elevation: 3,
  },
  quickActionIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.bold,
    lineHeight: 17,
  },

  // ─── Desktop Styles ─────────────────────────────────────────────────────
  safeAreaDesktop: {
    flex: 1,
    backgroundColor: colors.background.surface,
  },
  desktopHeader: {
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  desktopHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: 800,
  },
  desktopHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  desktopHeaderTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  desktopHeaderGreeting: {
    fontSize: typography.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  desktopHeaderAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  desktopScrollContent: {
    alignItems: 'center',
    paddingBottom: 32,
  },
  desktopContent: {
    padding: 32,
    paddingTop: 24,
    width: '100%' as any,
    maxWidth: 800,
  },
  desktopPageTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: 24,
  },
  desktopQuickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  desktopQuickCard: {
    width: '48%' as any,
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  desktopQuickIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  desktopQuickText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    textAlign: 'center',
  },
  desktopRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: spacing.md,
  },
  desktopHalfCard: {
    flex: 1,
    marginBottom: 0,
  },

  // ─── Shared Widget Styles ───────────────────────────────────────────────
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingTop: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing['4xl'],
  },
  widgetCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  widgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  widgetTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  widgetTitleAccent: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary[500],
  },
  viewAllLink: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[500],
    fontWeight: typography.fontWeight.medium,
  },
  viewDetailsLink: {
    fontSize: typography.fontSize.xs,
    color: colors.primary[500],
    fontWeight: typography.fontWeight.medium,
  },
  viewDetailsBtn: {
    marginTop: spacing.sm,
  },

  // Booking
  bookingItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookingIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  bookingInfo: {
    flex: 1,
  },
  bookingName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  bookingTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },

  // Visitor
  visitorItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  visitorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  visitorAvatarText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary[500],
  },
  visitorInfo: {
    flex: 1,
  },
  visitorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  visitorName: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  plateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1B3A5C',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  plateBadgeRow: {
    marginTop: 8,
    marginLeft: 56,
  },
  plateBadgeText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  visitorStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#22C55E',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusDotWhite: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semibold,
    color: '#FFFFFF',
  },
  visitorPassType: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: 4,
  },

  // Request
  requestItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  requestIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  requestInfo: {
    flex: 1,
  },
  requestTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  requestMeta: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },
  requestPriority: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  priorityText: {
    fontSize: 11,
    color: '#EF4444',
    fontWeight: typography.fontWeight.medium,
  },
  trackButton: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  trackButtonText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },

  // Announcements
  announcementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  announcementIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEF3E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  announcementInfo: {
    flex: 1,
  },
  announcementTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  announcementText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },

  // Empty
  emptyWidget: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  emptyWidgetText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[400],
  },
});
