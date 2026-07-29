import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useAuth, useInvitations, useTranslation, useNotificationInbox, useBookings, useRequests, useAnnouncements, useServices } from '@/hooks';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

const getGreetingKey = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'dashboard.goodMorning';
  if (hour < 18) return 'dashboard.goodAfternoon';
  return 'dashboard.goodEvening';
};

export const DashboardScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { t, currentLanguage } = useTranslation();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;
  const { activeInvitations } = useInvitations();
  const { unreadCount } = useNotificationInbox();
  const { upcomingBookings, isLoading: loadingBookings } = useBookings();
  const { openRequests, isLoading: loadingRequests } = useRequests();
  const { announcements, isLoading: loadingAnnouncements } = useAnnouncements();
  const { activeBookings: activeServiceBookings } = useServices();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const firstName = user?.firstName || user?.name || t('dashboard.resident');

  // Helper: strip \n from translation text for desktop single-line display
  const dt = (key: string) => t(key).replace(/\n/g, ' ');

  // Announcement category config
  const announcementCategoryConfig = (category: string) => {
    switch (category) {
      case 'security':
        return { icon: 'shield-outline' as IoniconsName, color: '#EF4444', bg: '#FEF2F2' };
      case 'maintenance':
        return { icon: 'build-outline' as IoniconsName, color: '#E8792B', bg: '#FFF7ED' };
      case 'community':
        return { icon: 'people-outline' as IoniconsName, color: '#8B5CF6', bg: '#F5F3FF' };
      case 'events':
        return { icon: 'calendar-outline' as IoniconsName, color: '#0EA5E9', bg: '#F0F9FF' };
      case 'poll':
        return { icon: 'bar-chart-outline' as IoniconsName, color: '#16A34A', bg: '#F0FDF4' };
      default:
        return { icon: 'megaphone-outline' as IoniconsName, color: '#64748B', bg: '#F1F5F9' };
    }
  };

  // Booking status config
  const bookingStatusConfig = (status: string) => {
    switch (status) {
      case 'upcoming':
        return { label: t('bookings.upcoming'), color: '#16A34A', bg: '#F0FDF4', icon: 'checkmark-circle' as IoniconsName };
      case 'waitlisted':
        return { label: t('bookings.waitlisted'), color: '#E8792B', bg: '#FFF7ED', icon: 'time' as IoniconsName };
      case 'completed':
        return { label: t('bookings.completed'), color: '#64748B', bg: '#F1F5F9', icon: 'checkmark-done' as IoniconsName };
      case 'cancelled':
        return { label: t('bookings.cancelled'), color: '#EF4444', bg: '#FEF2F2', icon: 'close-circle' as IoniconsName };
      default:
        return { label: status, color: '#94A3B8', bg: '#F8FAFC', icon: 'ellipse' as IoniconsName };
    }
  };

  // Service booking status config
  const serviceStatusConfig = (status: string) => {
    switch (status) {
      case 'pending':
        return { label: t('services.statusPending'), color: '#E8792B', bg: '#FFF7ED', icon: 'time' as IoniconsName };
      case 'active':
        return { label: t('services.statusActive'), color: '#2563EB', bg: '#DBEAFE', icon: 'play-circle' as IoniconsName };
      case 'confirmed':
        return { label: t('services.statusConfirmed'), color: '#0D9488', bg: '#CCFBF1', icon: 'checkmark-circle' as IoniconsName };
      case 'completed':
        return { label: t('services.statusCompleted'), color: '#16A34A', bg: '#DCFCE7', icon: 'checkmark-done' as IoniconsName };
      case 'cancelled':
        return { label: t('services.statusCancelled'), color: '#EF4444', bg: '#FEF2F2', icon: 'close-circle' as IoniconsName };
      default:
        return { label: status, color: '#94A3B8', bg: '#F8FAFC', icon: 'ellipse' as IoniconsName };
    }
  };

  const formatServiceTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const formatServiceDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(currentLanguage === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'short' });
  };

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
            <TouchableOpacity
              style={styles.desktopHeaderLeft}
              onPress={() => navigation.navigate('Profile' as never)}
              activeOpacity={0.7}
            >
              {user?.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  style={styles.desktopHeaderAvatarImg}
                />
              ) : (
                <View style={styles.desktopHeaderIconWrap}>
                  <Text style={styles.avatarInitial}>
                    {firstName.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <View>
                <Text style={styles.desktopHeaderTitle}>{t('nav.home')}</Text>
                <Text style={styles.desktopHeaderGreeting}>
                  {t(getGreetingKey())}, {firstName}
                </Text>
              </View>
            </TouchableOpacity>
            <View style={styles.headerRight}>
              <TouchableOpacity
                style={styles.notifButton}
                onPress={() => navigation.navigate('Profile' as never, { screen: 'NotificationInbox' } as never)}
                activeOpacity={0.7}
              >
                <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
                {unreadCount > 0 && (
                  <View style={styles.notifBadge}>
                    <Text style={styles.notifBadgeText}>{unreadCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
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

            {/* Quick Actions — 4 in a row, tinted like mobile */}
            <View style={styles.desktopQuickGrid}>
              <TouchableOpacity
                style={[styles.desktopQuickCard, { backgroundColor: '#EFF6FF', borderLeftColor: '#1B3A5C' }]}
                onPress={() => navigation.navigate('Access' as never)}
                activeOpacity={0.7}
              >
                <View style={[styles.desktopQuickIcon, { backgroundColor: '#1B3A5C' }]}>
                  <Ionicons name="key" size={22} color="#FFFFFF" />
                </View>
                <View style={styles.desktopQuickCardInfo}>
                  <Text style={[styles.desktopQuickText, { color: '#1B3A5C' }]}>{dt('dashboard.openGate')}</Text>
                  <Text style={styles.desktopQuickSub}>{t('access.title')}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.desktopQuickCard, { backgroundColor: '#ECFDF5', borderLeftColor: '#16A34A' }]}
                onPress={() => navigation.navigate('Access' as never, { screen: 'CreateInvitation' } as never)}
                activeOpacity={0.7}
              >
                <View style={[styles.desktopQuickIcon, { backgroundColor: '#16A34A' }]}>
                  <Ionicons name="person-add" size={22} color="#FFFFFF" />
                </View>
                <View style={styles.desktopQuickCardInfo}>
                  <Text style={[styles.desktopQuickText, { color: '#15803D' }]}>{dt('dashboard.inviteVisitor')}</Text>
                  <Text style={styles.desktopQuickSub}>{t('nav.visitors')}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.desktopQuickCard, { backgroundColor: '#FFF7ED', borderLeftColor: '#E8792B' }]}
                onPress={() => navigation.navigate('Bookings' as never)}
                activeOpacity={0.7}
              >
                <View style={[styles.desktopQuickIcon, { backgroundColor: '#E8792B' }]}>
                  <Ionicons name="calendar" size={22} color="#FFFFFF" />
                </View>
                <View style={styles.desktopQuickCardInfo}>
                  <Text style={[styles.desktopQuickText, { color: '#C2410C' }]}>{dt('dashboard.bookAmenity')}</Text>
                  <Text style={styles.desktopQuickSub}>{t('nav.bookings')}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.desktopQuickCard, { backgroundColor: '#FEF2F2', borderLeftColor: '#EF4444' }]}
                onPress={() => navigation.navigate('Requests' as never, { screen: 'CreateRequest' } as never)}
                activeOpacity={0.7}
              >
                <View style={[styles.desktopQuickIcon, { backgroundColor: '#EF4444' }]}>
                  <Ionicons name="document-text" size={22} color="#FFFFFF" />
                </View>
                <View style={styles.desktopQuickCardInfo}>
                  <Text style={[styles.desktopQuickText, { color: '#DC2626' }]}>{dt('dashboard.createRequest')}</Text>
                  <Text style={styles.desktopQuickSub}>{t('nav.requests')}</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Data cards — 2x2 grid */}
            <View style={styles.desktopDataGrid}>
              {/* Upcoming Bookings */}
              <TouchableOpacity
                style={styles.desktopDataCard}
                onPress={() => navigation.navigate('Bookings' as never)}
                activeOpacity={0.7}
              >
                <View style={styles.desktopDataCardHeader}>
                  <View style={styles.desktopCardIconWrap}>
                    <Ionicons name="calendar" size={18} color="#1B3A5C" />
                  </View>
                  <Text style={styles.desktopDataCardTitle}>{t('dashboard.nextBooking')}</Text>
                  {upcomingBookings.length > 0 && (
                    <View style={styles.desktopDataBadge}>
                      <Text style={styles.desktopDataBadgeText}>{upcomingBookings.length}</Text>
                    </View>
                  )}
                  <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
                </View>
                {upcomingBookings.length === 0 ? (
                  <Text style={styles.desktopDataEmpty}>{t('dashboard.noBookings')}</Text>
                ) : (
                  upcomingBookings.slice(0, 3).map((b) => {
                    const sc = bookingStatusConfig(b.status);
                    return (
                      <View key={b.id} style={styles.desktopBookingRow}>
                        <View style={[styles.desktopBookingIcon, { backgroundColor: sc.bg }]}>
                          <Ionicons name={b.amenityIcon as IoniconsName || 'fitness-outline'} size={18} color={sc.color} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.desktopDataRowLabel} numberOfLines={1}>{b.amenityName}</Text>
                          <Text style={styles.desktopDataRowSub}>{b.date} · {b.startTime}–{b.endTime}</Text>
                        </View>
                        <View style={[styles.desktopStatusPill, { backgroundColor: sc.bg }]}>
                          <Ionicons name={sc.icon} size={11} color={sc.color} />
                          <Text style={[styles.desktopStatusPillText, { color: sc.color }]}>
                            {b.status === 'waitlisted' && b.queuePosition ? `#${b.queuePosition}` : sc.label}
                          </Text>
                        </View>
                      </View>
                    );
                  })
                )}
              </TouchableOpacity>

              {/* My Services */}
              <TouchableOpacity
                style={styles.desktopDataCard}
                onPress={() => navigation.navigate('Services' as never, { screen: 'MyServices' } as never)}
                activeOpacity={0.7}
              >
                <View style={styles.desktopDataCardHeader}>
                  <View style={[styles.desktopCardIconWrap, { backgroundColor: '#F5F3FF' }]}>
                    <Ionicons name="briefcase" size={18} color="#8B5CF6" />
                  </View>
                  <Text style={styles.desktopDataCardTitle}>
                    {currentLanguage === 'fr' ? 'Mes services' : 'My services'}
                  </Text>
                  {activeServiceBookings.length > 0 && (
                    <View style={[styles.desktopDataBadge, { backgroundColor: '#8B5CF6' }]}>
                      <Text style={styles.desktopDataBadgeText}>{activeServiceBookings.length}</Text>
                    </View>
                  )}
                  <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
                </View>
                {activeServiceBookings.length === 0 ? (
                  <Text style={styles.desktopDataEmpty}>
                    {currentLanguage === 'fr' ? 'Aucune réservation de service' : 'No service bookings'}
                  </Text>
                ) : (
                  activeServiceBookings.slice(0, 3).map((sb) => {
                    const sc = serviceStatusConfig(sb.status);
                    return (
                      <View key={sb.id} style={styles.desktopBookingRow}>
                        <View style={[styles.desktopBookingIcon, { backgroundColor: sc.bg }]}>
                          <Ionicons name={sc.icon} size={18} color={sc.color} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.desktopDataRowLabel} numberOfLines={1}>{sb.serviceName}</Text>
                          <Text style={styles.desktopDataRowSub}>
                            {formatServiceDate(sb.scheduledDate)} · {formatServiceTime(sb.scheduledDate)}
                            {sb.endDate ? `–${formatServiceTime(sb.endDate)}` : ''}
                          </Text>
                        </View>
                        <View style={[styles.desktopStatusPill, { backgroundColor: sc.bg }]}>
                          <Ionicons name={sc.icon} size={11} color={sc.color} />
                          <Text style={[styles.desktopStatusPillText, { color: sc.color }]}>{sc.label}</Text>
                        </View>
                      </View>
                    );
                  })
                )}
              </TouchableOpacity>

              {/* Active Visitors */}
              <TouchableOpacity
                style={styles.desktopDataCard}
                onPress={() => navigation.navigate('Access' as never)}
                activeOpacity={0.7}
              >
                <View style={styles.desktopDataCardHeader}>
                  <View style={[styles.desktopCardIconWrap, { backgroundColor: '#ECFDF5' }]}>
                    <Ionicons name="people" size={18} color="#16A34A" />
                  </View>
                  <Text style={styles.desktopDataCardTitle}>{t('dashboard.activeVisitor')}</Text>
                  {activeInvitations.length > 0 && (
                    <View style={[styles.desktopDataBadge, { backgroundColor: '#16A34A' }]}>
                      <Text style={styles.desktopDataBadgeText}>{activeInvitations.length}</Text>
                    </View>
                  )}
                  <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
                </View>
                {activeInvitations.length === 0 ? (
                  <Text style={styles.desktopDataEmpty}>{t('dashboard.noActiveVisitors')}</Text>
                ) : (
                  activeInvitations.slice(0, 3).map((v) => (
                    <View key={v.id} style={styles.desktopDataRow}>
                      <Text style={styles.desktopDataRowLabel} numberOfLines={1}>{v.visitorName}</Text>
                      <Text style={styles.desktopDataRowSub}>{v.visitTimeStart}–{v.visitTimeEnd}</Text>
                    </View>
                  ))
                )}
              </TouchableOpacity>

              {/* Open Requests */}
              <TouchableOpacity
                style={styles.desktopDataCard}
                onPress={() => navigation.navigate('Requests' as never)}
                activeOpacity={0.7}
              >
                <View style={styles.desktopDataCardHeader}>
                  <View style={[styles.desktopCardIconWrap, { backgroundColor: '#FFF7ED' }]}>
                    <Ionicons name="construct" size={18} color="#E8792B" />
                  </View>
                  <Text style={styles.desktopDataCardTitle}>{t('dashboard.openRequest')}</Text>
                  {openRequests.length > 0 && (
                    <View style={[styles.desktopDataBadge, { backgroundColor: '#E8792B' }]}>
                      <Text style={styles.desktopDataBadgeText}>{openRequests.length}</Text>
                    </View>
                  )}
                  <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
                </View>
                {openRequests.length === 0 ? (
                  <Text style={styles.desktopDataEmpty}>{t('dashboard.noRequests')}</Text>
                ) : (
                  openRequests.slice(0, 3).map((r) => {
                    const priorityColor = r.priority === 'HIGH' || r.priority === 'URGENT' ? '#EF4444' : r.priority === 'MEDIUM' ? '#E8792B' : '#64748B';
                    return (
                      <View key={r.id} style={styles.desktopDataRow}>
                        <Text style={styles.desktopDataRowLabel} numberOfLines={1}>{r.title}</Text>
                        <Text style={styles.desktopDataRowSub}>{t(`requests.${r.status?.toLowerCase() || 'open'}`)} · {t(`requests.priority_${r.priority}`)}</Text>
                      </View>
                    );
                  })
                )}
              </TouchableOpacity>

              {/* Announcements */}
              <TouchableOpacity
                style={styles.desktopDataCard}
                onPress={() => navigation.navigate('Hub' as never)}
                activeOpacity={0.7}
              >
                <View style={styles.desktopDataCardHeader}>
                  <View style={[styles.desktopCardIconWrap, { backgroundColor: '#FEF2F2' }]}>
                    <Ionicons name="megaphone" size={18} color="#EF4444" />
                  </View>
                  <Text style={styles.desktopDataCardTitle}>{t('dashboard.announcements')}</Text>
                  {announcements.length > 0 && (
                    <View style={[styles.desktopDataBadge, { backgroundColor: '#EF4444' }]}>
                      <Text style={styles.desktopDataBadgeText}>{announcements.length}</Text>
                    </View>
                  )}
                  <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
                </View>
                {announcements.length === 0 ? (
                  <Text style={styles.desktopDataEmpty}>{t('dashboard.noAnnouncements')}</Text>
                ) : (
                  announcements.slice(0, 3).map((a) => {
                    const cat = announcementCategoryConfig(a.category);
                    return (
                      <View key={a.id} style={styles.desktopAnnouncementRow}>
                        <View style={[styles.desktopAnnouncementIcon, { backgroundColor: cat.bg }]}>
                          <Ionicons name={cat.icon} size={16} color={cat.color} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <View style={styles.desktopAnnouncementTitleRow}>
                            <Text style={styles.desktopDataRowLabel} numberOfLines={1}>{a.title}</Text>
                            {a.isNew && (
                              <View style={styles.desktopNewBadge}>
                                <Text style={styles.desktopNewBadgeText}>{t('hub.new')}</Text>
                              </View>
                            )}
                            {a.isPinned && <Ionicons name="pin" size={12} color="#E8792B" />}
                          </View>
                          <View style={styles.desktopAnnouncementMeta}>
                            <Text style={styles.desktopDataRowSub}>{a.authorName} · {t(`hub.${a.category || 'general'}`)}</Text>
                            {a.commentsCount > 0 && (
                              <View style={styles.desktopCommentCount}>
                                <Ionicons name="chatbubble-outline" size={11} color="#94A3B8" />
                                <Text style={styles.desktopDataRowSub}>{a.commentsCount}</Text>
                              </View>
                            )}
                          </View>
                        </View>
                      </View>
                    );
                  })
                )}
              </TouchableOpacity>
            </View>

            <View style={{ height: spacing.lg }} />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ─── Mobile Layout ────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={m.safeArea}>
      <View style={m.container}>
        {/* Clean Header — white, no gradient */}
        <View style={m.header}>
          <TouchableOpacity
            style={m.headerLeft}
            onPress={() => navigation.navigate('Profile' as never)}
            activeOpacity={0.7}
          >
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={m.avatar} />
            ) : (
              <View style={m.avatarFallback}>
                <Text style={m.avatarLetter}>{firstName.charAt(0).toUpperCase()}</Text>
              </View>
            )}
            <View>
              <Text style={m.greeting}>{t(getGreetingKey())},</Text>
              <Text style={m.userName}>{firstName}</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={m.notifBtn}
            onPress={() => navigation.navigate('Profile' as never, { screen: 'NotificationInbox' } as never)}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
            {unreadCount > 0 && (
              <View style={m.notifBadge}>
                <Text style={m.notifBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={m.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          showsVerticalScrollIndicator={false}
        >
          {/* Quick Actions — 2x2 clean grid */}
          <View style={m.actionsGrid}>
            <TouchableOpacity style={m.actionCard} onPress={() => navigation.navigate('Access' as never)} activeOpacity={0.7}>
              <Ionicons name="key-outline" size={26} color="#FFFFFF" />
              <Text style={m.actionLabel}>{t('dashboard.openGate')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={m.actionCard} onPress={() => navigation.navigate('Access' as never, { screen: 'CreateInvitation' } as never)} activeOpacity={0.7}>
              <Ionicons name="person-add-outline" size={26} color="#FFFFFF" />
              <Text style={m.actionLabel}>{t('dashboard.inviteVisitor')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={m.actionCard} onPress={() => navigation.navigate('Bookings' as never)} activeOpacity={0.7}>
              <Ionicons name="calendar-outline" size={26} color="#FFFFFF" />
              <Text style={m.actionLabel}>{t('dashboard.bookAmenity')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={m.actionCard} onPress={() => navigation.navigate('Requests' as never, { screen: 'CreateRequest' } as never)} activeOpacity={0.7}>
              <Ionicons name="document-text-outline" size={26} color="#FFFFFF" />
              <Text style={m.actionLabel}>{t('dashboard.createRequest')}</Text>
            </TouchableOpacity>
          </View>

          {/* ── Upcoming Bookings Card ── */}
          <TouchableOpacity
            style={m.card}
            onPress={() => navigation.navigate('Bookings' as never)}
            activeOpacity={0.7}
          >
            <View style={m.cardHeader}>
              <View style={m.cardIconWrap}>
                <Ionicons name="calendar" size={16} color="#1B3A5C" />
              </View>
              <Text style={m.cardTitle}>{t('dashboard.nextBooking')}</Text>
              {upcomingBookings.length > 0 && (
                <View style={m.cardBadge}>
                  <Text style={m.cardBadgeText}>{upcomingBookings.length}</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
            </View>
            {upcomingBookings.length === 0 ? (
              <Text style={m.cardEmpty}>{t('dashboard.noBookings')}</Text>
            ) : (
              upcomingBookings.slice(0, 3).map((b) => {
                const sc = bookingStatusConfig(b.status);
                return (
                  <View key={b.id} style={m.bookingRow}>
                    <View style={[m.bookingIconCircle, { backgroundColor: sc.bg }]}>
                      <Ionicons name={b.amenityIcon as IoniconsName || 'fitness-outline'} size={18} color={sc.color} />
                    </View>
                    <View style={m.bookingInfo}>
                      <Text style={m.bookingName} numberOfLines={1}>{b.amenityName}</Text>
                      <View style={m.bookingMeta}>
                        <Ionicons name="time-outline" size={12} color="#94A3B8" />
                        <Text style={m.bookingTime}>{b.date} · {b.startTime}–{b.endTime}</Text>
                      </View>
                    </View>
                    <View style={[m.statusPill, { backgroundColor: sc.bg }]}>
                      <Ionicons name={sc.icon} size={10} color={sc.color} />
                      <Text style={[m.statusPillText, { color: sc.color }]}>
                        {b.status === 'waitlisted' && b.queuePosition ? `#${b.queuePosition}` : sc.label}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </TouchableOpacity>

          {/* ── My Services Card ── */}
          <TouchableOpacity
            style={m.card}
            onPress={() => navigation.navigate('Services' as never, { screen: 'MyServices' } as never)}
            activeOpacity={0.7}
          >
            <View style={m.cardHeader}>
              <View style={[m.cardIconWrap, { backgroundColor: '#F5F3FF' }]}>
                <Ionicons name="briefcase" size={16} color="#8B5CF6" />
              </View>
              <Text style={m.cardTitle}>
                {currentLanguage === 'fr' ? 'Mes services' : 'My services'}
              </Text>
              {activeServiceBookings.length > 0 && (
                <View style={[m.cardBadge, { backgroundColor: '#8B5CF6' }]}>
                  <Text style={m.cardBadgeText}>{activeServiceBookings.length}</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
            </View>
            {activeServiceBookings.length === 0 ? (
              <Text style={m.cardEmpty}>
                {currentLanguage === 'fr' ? 'Aucune réservation de service' : 'No service bookings'}
              </Text>
            ) : (
              activeServiceBookings.slice(0, 3).map((sb) => {
                const sc = serviceStatusConfig(sb.status);
                return (
                  <View key={sb.id} style={m.bookingRow}>
                    <View style={[m.bookingIconCircle, { backgroundColor: sc.bg }]}>
                      <Ionicons name={sc.icon} size={18} color={sc.color} />
                    </View>
                    <View style={m.bookingInfo}>
                      <Text style={m.bookingName} numberOfLines={1}>{sb.serviceName}</Text>
                      <View style={m.bookingMeta}>
                        <Ionicons name="time-outline" size={12} color="#94A3B8" />
                        <Text style={m.bookingTime}>
                          {formatServiceDate(sb.scheduledDate)} · {formatServiceTime(sb.scheduledDate)}
                          {sb.endDate ? `–${formatServiceTime(sb.endDate)}` : ''}
                        </Text>
                      </View>
                    </View>
                    <View style={[m.statusPill, { backgroundColor: sc.bg }]}>
                      <Ionicons name={sc.icon} size={10} color={sc.color} />
                      <Text style={[m.statusPillText, { color: sc.color }]}>{sc.label}</Text>
                    </View>
                  </View>
                );
              })
            )}
          </TouchableOpacity>

          {/* ── Active Visitors Card ── */}
          <TouchableOpacity
            style={m.card}
            onPress={() => navigation.navigate('Access' as never)}
            activeOpacity={0.7}
          >
            <View style={m.cardHeader}>
              <View style={[m.cardIconWrap, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="people" size={16} color="#16A34A" />
              </View>
              <Text style={m.cardTitle}>{t('dashboard.activeVisitor')}</Text>
              {activeInvitations.length > 0 && (
                <View style={[m.cardBadge, { backgroundColor: '#16A34A' }]}>
                  <Text style={m.cardBadgeText}>{activeInvitations.length}</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
            </View>
            {activeInvitations.length === 0 ? (
              <Text style={m.cardEmpty}>{t('dashboard.noActiveVisitors')}</Text>
            ) : (
              activeInvitations.slice(0, 2).map((v) => (
                <View key={v.id} style={m.cardRow}>
                  <View style={m.visitorInitial}>
                    <Text style={m.visitorInitialText}>{v.visitorName?.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={m.cardRowLabel} numberOfLines={1}>{v.visitorName}</Text>
                    <Text style={m.cardRowSub}>{v.visitTimeStart}–{v.visitTimeEnd}</Text>
                  </View>
                </View>
              ))
            )}
          </TouchableOpacity>

          {/* ── Open Requests Card ── */}
          <TouchableOpacity
            style={m.card}
            onPress={() => navigation.navigate('Requests' as never)}
            activeOpacity={0.7}
          >
            <View style={m.cardHeader}>
              <View style={[m.cardIconWrap, { backgroundColor: '#FFF7ED' }]}>
                <Ionicons name="construct" size={16} color="#E8792B" />
              </View>
              <Text style={m.cardTitle}>{t('dashboard.openRequest')}</Text>
              {openRequests.length > 0 && (
                <View style={[m.cardBadge, { backgroundColor: '#E8792B' }]}>
                  <Text style={m.cardBadgeText}>{openRequests.length}</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
            </View>
            {openRequests.length === 0 ? (
              <Text style={m.cardEmpty}>{t('dashboard.noRequests')}</Text>
            ) : (
              openRequests.slice(0, 2).map((r) => {
                const priorityColor = r.priority === 'HIGH' || r.priority === 'URGENT' ? '#EF4444' : r.priority === 'MEDIUM' ? '#E8792B' : '#64748B';
                return (
                  <View key={r.id} style={m.cardRow}>
                    <View style={[m.requestDot, { backgroundColor: priorityColor }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={m.cardRowLabel} numberOfLines={1}>{r.title}</Text>
                      <Text style={m.cardRowSub}>{t(`requests.${r.status?.toLowerCase() || 'open'}`)} · {t(`requests.priority_${r.priority}`)}</Text>
                    </View>
                  </View>
                );
              })
            )}
          </TouchableOpacity>

          {/* ── Announcements Card ── */}
          <TouchableOpacity
            style={m.card}
            onPress={() => navigation.navigate('Hub' as never)}
            activeOpacity={0.7}
          >
            <View style={m.cardHeader}>
              <View style={[m.cardIconWrap, { backgroundColor: '#FEF2F2' }]}>
                <Ionicons name="megaphone" size={16} color="#EF4444" />
              </View>
              <Text style={m.cardTitle}>{t('dashboard.announcements')}</Text>
              {announcements.length > 0 && (
                <View style={[m.cardBadge, { backgroundColor: '#EF4444' }]}>
                  <Text style={m.cardBadgeText}>{announcements.length}</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
            </View>
            {announcements.length === 0 ? (
              <Text style={m.cardEmpty}>{t('dashboard.noAnnouncements')}</Text>
            ) : (
              announcements.slice(0, 3).map((a) => {
                const cat = announcementCategoryConfig(a.category);
                return (
                  <View key={a.id} style={m.announcementRow}>
                    <View style={[m.announcementIconCircle, { backgroundColor: cat.bg }]}>
                      <Ionicons name={cat.icon} size={16} color={cat.color} />
                    </View>
                    <View style={m.announcementInfo}>
                      <View style={m.announcementTitleRow}>
                        <Text style={m.announcementTitle} numberOfLines={1}>{a.title}</Text>
                        {a.isNew && (
                          <View style={m.newBadge}>
                            <Text style={m.newBadgeText}>{t('hub.new')}</Text>
                          </View>
                        )}
                        {a.isPinned && (
                          <Ionicons name="pin" size={12} color="#E8792B" />
                        )}
                      </View>
                      <View style={m.announcementMeta}>
                        <Text style={m.announcementAuthor}>{a.authorName}</Text>
                        <Text style={m.announcementDot}>·</Text>
                        <Text style={m.announcementCategory}>{t(`hub.${a.category || 'general'}`)}</Text>
                        {a.commentsCount > 0 && (
                          <>
                            <Text style={m.announcementDot}>·</Text>
                            <Ionicons name="chatbubble-outline" size={10} color="#94A3B8" />
                            <Text style={m.announcementCategory}>{a.commentsCount}</Text>
                          </>
                        )}
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </TouchableOpacity>

          <View style={{ height: 24 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

// ─── Mobile Styles (minimalist) ─────────────────────────────────────────
const m = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1B3A5C',
  },
  container: {
    flex: 1,
    backgroundColor: '#1B3A5C',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#1B3A5C',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLetter: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  greeting: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: typography.fontWeight.medium,
  },
  userName: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
    marginTop: 1,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  notifBadgeText: {
    fontSize: 9,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 30,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  actionCard: {
    width: '47%' as any,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semibold,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cardIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: '#1E293B',
  },
  cardBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#1B3A5C',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  cardBadgeText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  // Booking-specific row (richer design)
  bookingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  bookingIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookingInfo: {
    flex: 1,
  },
  bookingName: {
    fontSize: 14,
    fontWeight: typography.fontWeight.semibold,
    color: '#1E293B',
  },
  bookingMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  bookingTime: {
    fontSize: 12,
    color: '#94A3B8',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
  },
  // Visitor-specific
  visitorInitial: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  visitorInitialText: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: '#16A34A',
  },
  // Request-specific
  requestDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  // Announcement-specific
  announcementRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  announcementIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  announcementInfo: {
    flex: 1,
  },
  announcementTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  announcementTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: typography.fontWeight.semibold,
    color: '#1E293B',
  },
  newBadge: {
    backgroundColor: '#EF4444',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  newBadgeText: {
    fontSize: 9,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  announcementMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  announcementAuthor: {
    fontSize: 12,
    color: '#94A3B8',
  },
  announcementDot: {
    fontSize: 12,
    color: '#CBD5E1',
  },
  announcementCategory: {
    fontSize: 12,
    color: '#94A3B8',
  },
  // Generic card rows (visitors, requests)
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  cardRowLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: typography.fontWeight.medium,
    color: '#334155',
  },
  cardRowSub: {
    fontSize: 12,
    color: '#94A3B8',
  },
  cardEmpty: {
    fontSize: 13,
    color: '#CBD5E1',
    fontStyle: 'italic',
    paddingVertical: 8,
    textAlign: 'center',
  },
});

const styles = StyleSheet.create({
  // ─── Desktop shared ──────────────────────────────────────────────────
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notifButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  notifBadgeText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  avatarInitial: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  desktopHeaderAvatarImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },

  // ─── Desktop Styles ─────────────────────────────────────────────────────
  safeAreaDesktop: {
    flex: 1,
    backgroundColor: colors.background.surface,
  },
  desktopHeader: {
    paddingVertical: 18,
    paddingHorizontal: 40,
  },
  desktopHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  desktopHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  desktopHeaderIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  desktopHeaderTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  desktopHeaderGreeting: {
    fontSize: typography.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  desktopHeaderAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  desktopScrollContent: {
    paddingBottom: 32,
  },
  desktopContent: {
    padding: 40,
    paddingTop: 28,
    width: '100%' as any,
  },
  desktopQuickGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 28,
  },
  desktopQuickCard: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  desktopQuickIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  desktopQuickCardInfo: {
    flex: 1,
  },
  desktopQuickText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    lineHeight: 20,
  },
  desktopQuickSub: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },
  desktopRow: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 20,
  },
  desktopHalfCard: {
    flex: 1,
    marginBottom: 0,
  },
  desktopDataGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  desktopDataCard: {
    width: '48%' as any,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  desktopDataCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  desktopCardIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  desktopDataCardTitle: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: '#1E293B',
  },
  desktopDataBadge: {
    minWidth: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#1B3A5C',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 7,
  },
  desktopDataBadgeText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  // Desktop booking row
  desktopBookingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  desktopBookingIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  desktopStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  desktopStatusPillText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
  },
  desktopDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  desktopDataRowLabel: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: '#334155',
  },
  desktopDataRowSub: {
    fontSize: typography.fontSize.xs,
    color: '#94A3B8',
    marginTop: 2,
  },
  desktopDataEmpty: {
    fontSize: typography.fontSize.sm,
    color: '#CBD5E1',
    fontStyle: 'italic',
    paddingVertical: 8,
    textAlign: 'center',
  },
  // Desktop announcement row
  desktopAnnouncementRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  desktopAnnouncementIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  desktopAnnouncementTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  desktopNewBadge: {
    backgroundColor: '#EF4444',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  desktopNewBadgeText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  desktopAnnouncementMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  desktopCommentCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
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

  // Section Cards — shared
  sectionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  sectionCard: {
    width: '48%' as any,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    borderTopWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  sectionCardMobile: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    borderTopWidth: 3,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  sectionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  sectionCardIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionCardIconSm: {
    width: 32,
    height: 32,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionCardTitle: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  sectionCardTitleMobile: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  sectionCardList: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    gap: 6,
  },

  // Activity rows — desktop
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderLeftWidth: 3,
  },
  activityIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityRowInfo: {
    flex: 1,
  },
  activityRowLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  activityRowTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: 1,
  },

  // Activity rows — mobile
  activityRowMobile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderLeftWidth: 3,
  },
  activityIconCircleSm: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityRowInfoMobile: {
    flex: 1,
  },
  activityRowLabelMobile: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  activityRowTimeMobile: {
    fontSize: 10,
    color: colors.text.secondary,
    marginTop: 1,
  },

  // Status pills
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
  },
  statusPillMobile: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusPillTextMobile: {
    fontSize: 9,
    fontWeight: typography.fontWeight.bold,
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
