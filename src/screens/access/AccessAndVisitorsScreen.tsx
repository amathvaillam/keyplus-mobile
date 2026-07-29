import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Animated,
  RefreshControl,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useAuth, useTranslation, useInvitations } from '@/hooks';

const ACCESS_POINTS = [
  { id: 'main', icon: 'business-outline' as const, color: '#16A34A' },
  { id: 'parking', icon: 'car-outline' as const, color: '#2563EB' },
  { id: 'building', icon: 'home-outline' as const, color: '#7C3AED' },
  { id: 'pool', icon: 'water-outline' as const, color: '#E8792B' },
];

const MOCK_ACTIVITY = [
  { id: '1', point: 'mainGate', type: 'entry' as const, time: '8:32 AM', day: 'today' },
  { id: '2', point: 'parkingGate', type: 'entry' as const, time: '8:33 AM', day: 'today' },
  { id: '3', point: 'mainGate', type: 'exit' as const, time: '6:15 PM', day: 'yesterday' },
  { id: '4', point: 'buildingDoor', type: 'entry' as const, time: '6:18 PM', day: 'yesterday' },
  { id: '5', point: 'poolArea', type: 'entry' as const, time: '3:00 PM', day: 'yesterday' },
];

export const AccessAndVisitorsScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [subTab, setSubTab] = useState<'access' | 'visitors'>('access');

  // ─── Access state ──────────────────────────────
  const [openingGate, setOpeningGate] = useState<string | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const qrGlow = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(qrGlow, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(qrGlow, { toValue: 0.3, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, [qrGlow]);

  const handleOpenGate = (gate: string) => {
    setOpeningGate(gate);
    Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 0.92, duration: 100, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
    setTimeout(() => {
      setOpeningGate(null);
      showAlert(t('common.success'), t('access.gateOpened'));
    }, 1200);
  };

  const unitNumber = user?.unitNumber || '352A';

  const accessPointNames: Record<string, string> = {
    main: t('access.mainGate'),
    parking: t('access.parkingGate'),
    building: t('access.buildingDoor'),
    pool: t('access.poolArea'),
  };

  const accessPointStatus: Record<string, { label: string; color: string }> = {
    main: { label: t('access.active'), color: '#16A34A' },
    parking: { label: t('access.active'), color: '#16A34A' },
    building: { label: t('access.active'), color: '#16A34A' },
    pool: { label: `${t('access.restricted')} · ${t('access.hoursOnly')}`, color: '#E8792B' },
  };

  const activityPointNames: Record<string, string> = {
    mainGate: t('access.mainGate'),
    parkingGate: t('access.parkingGate'),
    buildingDoor: t('access.buildingDoor'),
    poolArea: t('access.poolArea'),
  };

  // ─── Visitors state ────────────────────────────
  const {
    activeInvitations,
    pendingInvitations,
    completedInvitations,
  } = useInvitations();
  const [visitorsTab, setVisitorsTab] = useState<'active' | 'upcoming'>('active');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  return (
    <SafeAreaView style={s.safeArea}>
      <View style={s.container}>
        {/* Header */}
        <LinearGradient
          colors={['#1B3A5C', '#234B73', '#2C5C8A']}
          style={s.gradientHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <View style={s.headerTitleRow}>
            <Ionicons name="key-outline" size={24} color="#FFFFFF" />
            <Text style={s.headerTitle}>{t('access.title')}</Text>
          </View>

          {/* Sub-tabs */}
          <View style={s.subTabRow}>
            <TouchableOpacity
              style={[s.subTab, subTab === 'access' && s.subTabActive]}
              onPress={() => setSubTab('access')}
            >
              <Ionicons
                name="qr-code-outline"
                size={16}
                color={subTab === 'access' ? '#1B3A5C' : 'rgba(255,255,255,0.7)'}
              />
              <Text style={[s.subTabText, subTab === 'access' && s.subTabTextActive]}>
                {t('access.tabDigitalKey')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.subTab, subTab === 'visitors' && s.subTabActive]}
              onPress={() => setSubTab('visitors')}
            >
              <Ionicons
                name="people-outline"
                size={16}
                color={subTab === 'visitors' ? '#1B3A5C' : 'rgba(255,255,255,0.7)'}
              />
              <Text style={[s.subTabText, subTab === 'visitors' && s.subTabTextActive]}>
                {t('access.tabVisitors')}
              </Text>
              {(activeInvitations.length + pendingInvitations.length) > 0 && (
                <View style={s.subTabBadge}>
                  <Text style={s.subTabBadgeText}>
                    {activeInvitations.length + pendingInvitations.length}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* ─── ACCESS CONTENT ─── */}
        {subTab === 'access' && (
          <ScrollView
            style={s.scrollView}
            contentContainerStyle={s.content}
            showsVerticalScrollIndicator={false}
          >
            {/* Digital Key + Gate Buttons */}
            <View style={s.digitalKeyCard}>
              <View style={s.qrSection}>
                <Animated.View style={[s.qrContainer, { opacity: qrGlow }]}>
                  <View style={s.qrOuter}>
                    <Ionicons name="qr-code" size={80} color="#1B3A5C" />
                  </View>
                </Animated.View>
                <View style={s.qrInfo}>
                  <Text style={s.digitalKeyTitle}>{t('access.myDigitalKey')}</Text>
                  <Text style={s.digitalKeyUnit}>Unit {unitNumber}</Text>
                  <Text style={s.digitalKeySub}>{t('access.scanToAccess')}</Text>
                </View>
              </View>

              <View style={s.gateButtons}>
                <Animated.View style={[s.gateButtonWrapper, openingGate === 'main' && { transform: [{ scale: pulseAnim }] }]}>
                  <TouchableOpacity
                    style={[s.gateButton, s.mainGateButton]}
                    onPress={() => handleOpenGate('main')}
                    activeOpacity={0.7}
                    disabled={!!openingGate}
                  >
                    <Ionicons name={openingGate === 'main' ? 'lock-open' : 'lock-closed-outline'} size={22} color="#FFFFFF" />
                    <Text style={s.gateButtonText}>{t('access.openMainGate')}</Text>
                  </TouchableOpacity>
                </Animated.View>
                <Animated.View style={[s.gateButtonWrapper, openingGate === 'parking' && { transform: [{ scale: pulseAnim }] }]}>
                  <TouchableOpacity
                    style={[s.gateButton, s.parkingGateButton]}
                    onPress={() => handleOpenGate('parking')}
                    activeOpacity={0.7}
                    disabled={!!openingGate}
                  >
                    <Ionicons name={openingGate === 'parking' ? 'lock-open' : 'car-outline'} size={22} color="#FFFFFF" />
                    <Text style={s.gateButtonText}>{t('access.openParkingGate')}</Text>
                  </TouchableOpacity>
                </Animated.View>
              </View>
            </View>

            {/* Access Points */}
            <Text style={s.sectionTitle}>{t('access.myAccessPoints')}</Text>
            <View style={s.accessPointsCard}>
              {ACCESS_POINTS.map((point, index) => {
                const status = accessPointStatus[point.id];
                const isLast = index === ACCESS_POINTS.length - 1;
                return (
                  <TouchableOpacity
                    key={point.id}
                    style={[s.accessPointRow, !isLast && s.accessPointBorder]}
                    activeOpacity={0.6}
                    onPress={() => showAlert(accessPointNames[point.id], `${status.label}`)}
                  >
                    <View style={[s.accessPointIcon, { backgroundColor: point.color + '15' }]}>
                      <Ionicons name={point.icon} size={22} color={point.color} />
                    </View>
                    <View style={s.accessPointInfo}>
                      <Text style={s.accessPointName}>{accessPointNames[point.id]}</Text>
                      <View style={s.accessPointStatusRow}>
                        <View style={[s.statusDot, { backgroundColor: status.color }]} />
                        <Text style={[s.accessPointStatusText, { color: status.color }]}>{status.label}</Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.neutral[400]} />
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Recent Activity */}
            <Text style={s.sectionTitle}>{t('access.recentActivity')}</Text>
            <View style={s.activityCard}>
              {MOCK_ACTIVITY.map((item, index) => {
                const isEntry = item.type === 'entry';
                const isLast = index === MOCK_ACTIVITY.length - 1;
                const dayLabel = item.day === 'today' ? t('access.today') : t('access.yesterday');
                return (
                  <View key={item.id} style={s.activityRow}>
                    <View style={s.timeline}>
                      <View style={[s.timelineDot, { backgroundColor: isEntry ? '#16A34A' : '#EF4444' }]} />
                      {!isLast && <View style={s.timelineLine} />}
                    </View>
                    <View style={[s.activityContent, !isLast && s.activityContentBorder]}>
                      <View style={s.activityTop}>
                        <Text style={s.activityPoint}>{activityPointNames[item.point]}</Text>
                        <View style={[s.activityTypeBadge, { backgroundColor: isEntry ? '#DCFCE7' : '#FEE2E2' }]}>
                          <Ionicons
                            name={isEntry ? 'arrow-down-circle' : 'arrow-up-circle'}
                            size={12}
                            color={isEntry ? '#16A34A' : '#EF4444'}
                          />
                          <Text style={[s.activityTypeText, { color: isEntry ? '#16A34A' : '#EF4444' }]}>
                            {isEntry ? t('access.entry') : t('access.exit')}
                          </Text>
                        </View>
                      </View>
                      <Text style={s.activityTime}>{dayLabel} · {item.time}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
            <View style={{ height: spacing.xl }} />
          </ScrollView>
        )}

        {/* ─── VISITORS CONTENT ─── */}
        {subTab === 'visitors' && (
          <>
            {/* Invite button + pending count */}
            <View style={s.visitorsToolbar}>
              <View style={s.pendingInfo}>
                <Ionicons name="time-outline" size={16} color={colors.text.secondary} />
                <Text style={s.pendingText}>
                  {pendingInvitations.length} {t('invitations.pendingInvitations')}
                </Text>
              </View>
              <TouchableOpacity
                style={s.inviteButton}
                onPress={() => navigation.navigate('CreateInvitation' as never)}
              >
                <Ionicons name="person-add" size={16} color="#FFFFFF" />
                <Text style={s.inviteButtonText}>{t('dashboard.inviteVisitor').replace('\n', ' ')}</Text>
              </TouchableOpacity>
            </View>

            {/* Visitors tabs */}
            <View style={s.visitorsTabs}>
              <TouchableOpacity
                style={[s.vTab, visitorsTab === 'active' && s.vTabActive]}
                onPress={() => setVisitorsTab('active')}
              >
                <Text style={[s.vTabText, visitorsTab === 'active' && s.vTabTextActive]}>
                  {t('invitations.active')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.vTab, visitorsTab === 'upcoming' && s.vTabActive]}
                onPress={() => setVisitorsTab('upcoming')}
              >
                <Text style={[s.vTabText, visitorsTab === 'upcoming' && s.vTabTextActive]}>
                  {t('invitations.upcoming')}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Visitors list */}
            <ScrollView
              style={s.scrollView}
              contentContainerStyle={s.content}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
              {visitorsTab === 'active' && (
                <>
                  <Text style={s.vSectionTitle}>{t('invitations.activeVisitors')}</Text>
                  {activeInvitations.length > 0 ? (
                    activeInvitations.map((inv) => (
                      <TouchableOpacity
                        key={inv.id}
                        style={s.visitorCard}
                        onPress={() => navigation.navigate('InvitationDetails' as never, { id: inv.id } as never)}
                      >
                        <View style={s.visitorAvatar}>
                          <Text style={s.avatarText}>{inv.visitorName?.charAt(0)?.toUpperCase() || 'V'}</Text>
                        </View>
                        <View style={s.visitorInfo}>
                          <Text style={s.visitorName}>{inv.visitorName}</Text>
                          <View style={s.visitorMeta}>
                            <View style={[s.vStatusDot, { backgroundColor: colors.visitor.arrived }]} />
                            <Text style={s.visitorStatus}>{t('dashboard.arrived')}</Text>
                            <Text style={s.visitorTime}>- Ends {inv.visitTimeEnd || '9:30 PM'}</Text>
                          </View>
                        </View>
                        {inv.vehiclePlateNumber && (
                          <View style={s.plateBadge}>
                            <Ionicons name="car-outline" size={12} color={colors.primary[500]} />
                            <Text style={s.plateText}>{inv.vehiclePlateNumber}</Text>
                          </View>
                        )}
                        <TouchableOpacity style={s.moreButton}>
                          <Ionicons name="ellipsis-horizontal" size={20} color={colors.neutral[400]} />
                        </TouchableOpacity>
                      </TouchableOpacity>
                    ))
                  ) : (
                    <View style={s.emptyState}>
                      <Ionicons name="people-outline" size={48} color={colors.neutral[300]} />
                      <Text style={s.emptyText}>{t('invitations.noActiveVisitorsShort')}</Text>
                    </View>
                  )}
                </>
              )}

              {visitorsTab === 'upcoming' && (
                <>
                  <Text style={s.vSectionTitle}>{t('invitations.upcomingVisits')}</Text>
                  {pendingInvitations.length > 0 ? (
                    pendingInvitations.map((inv) => (
                      <TouchableOpacity
                        key={inv.id}
                        style={s.visitorCard}
                        onPress={() => navigation.navigate('InvitationDetails' as never, { id: inv.id } as never)}
                      >
                        <View style={s.visitorAvatar}>
                          <Text style={s.avatarText}>{inv.visitorName?.charAt(0)?.toUpperCase() || 'V'}</Text>
                        </View>
                        <View style={s.visitorInfo}>
                          <Text style={s.visitorName}>{inv.visitorName}</Text>
                          <View style={s.visitorMeta}>
                            <View style={[s.vStatusDot, { backgroundColor: colors.visitor.scheduled }]} />
                            <Text style={s.visitorStatus}>{t('invitations.pending')}</Text>
                            <Text style={s.visitorTime}>
                              | {new Date(inv.visitDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, {inv.visitTimeStart}
                            </Text>
                          </View>
                        </View>
                        {inv.vehiclePlateNumber && (
                          <View style={s.plateBadge}>
                            <Ionicons name="car-outline" size={12} color={colors.primary[500]} />
                            <Text style={s.plateText}>{inv.vehiclePlateNumber}</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    ))
                  ) : (
                    <View style={s.emptyState}>
                      <Ionicons name="calendar-outline" size={48} color={colors.neutral[300]} />
                      <Text style={s.emptyText}>{t('invitations.noUpcomingVisits')}</Text>
                    </View>
                  )}
                </>
              )}

              {/* Visitor Log */}
              {completedInvitations && completedInvitations.length > 0 && (
                <>
                  <Text style={[s.vSectionTitle, { marginTop: spacing.lg }]}>{t('invitations.visitorLog')}</Text>
                  {completedInvitations.slice(0, 5).map((inv) => (
                    <View key={inv.id} style={s.logCard}>
                      <View style={s.visitorAvatar}>
                        <Text style={s.avatarText}>{inv.visitorName?.charAt(0)?.toUpperCase() || 'V'}</Text>
                      </View>
                      <View style={s.visitorInfo}>
                        <Text style={s.visitorName}>{inv.visitorName}</Text>
                        <Text style={s.logTime}>
                          {new Date(inv.visitDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </Text>
                      </View>
                      <View style={s.expiredBadge}>
                        <Text style={s.expiredText}>{t('invitations.expired')}</Text>
                      </View>
                    </View>
                  ))}
                </>
              )}

              <View style={{ height: spacing.xl }} />
            </ScrollView>
          </>
        )}
      </View>
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1B3A5C' },
  container: { flex: 1, backgroundColor: colors.background.surface },

  // Header
  gradientHeader: {
    paddingTop: 16, paddingBottom: 14, paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  headerTitle: {
    fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, color: '#FFFFFF',
  },

  // Sub-tabs
  subTabRow: { flexDirection: 'row', gap: 8 },
  subTab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  subTabActive: { backgroundColor: '#FFFFFF' },
  subTabText: {
    fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.7)',
  },
  subTabTextActive: { color: '#1B3A5C' },
  subTabBadge: {
    backgroundColor: '#EF4444', borderRadius: 10,
    minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 5,
  },
  subTabBadgeText: { fontSize: 10, fontWeight: '700', color: '#FFFFFF' },

  // Shared
  scrollView: { flex: 1 },
  content: { padding: spacing.lg, paddingTop: 16 },
  sectionTitle: {
    fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold,
    color: colors.text.primary, marginBottom: spacing.sm,
  },

  // ─── ACCESS styles ───
  digitalKeyCard: {
    backgroundColor: colors.white, borderRadius: 20, padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.10, shadowRadius: 12, elevation: 5,
  },
  qrSection: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  qrContainer: { marginRight: spacing.lg },
  qrOuter: {
    width: 110, height: 110, borderRadius: 16, backgroundColor: '#F0F4FF',
    borderWidth: 2, borderColor: '#1B3A5C20', justifyContent: 'center', alignItems: 'center',
  },
  qrInfo: { flex: 1 },
  digitalKeyTitle: { fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: colors.text.primary },
  digitalKeyUnit: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: colors.primary[500], marginTop: 2 },
  digitalKeySub: { fontSize: typography.fontSize.xs, color: colors.text.secondary, marginTop: 6, lineHeight: 16 },
  gateButtons: { flexDirection: 'row', gap: 12 },
  gateButtonWrapper: { flex: 1 },
  gateButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, borderRadius: 14, gap: 8,
  },
  mainGateButton: { backgroundColor: '#1B3A5C' },
  parkingGateButton: { backgroundColor: '#2563EB' },
  gateButtonText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
  accessPointsCard: {
    backgroundColor: colors.white, borderRadius: 16, paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  accessPointRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  accessPointBorder: { borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  accessPointIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  accessPointInfo: { flex: 1 },
  accessPointName: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: colors.text.primary },
  accessPointStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  accessPointStatusText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.medium },
  activityCard: {
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.md, paddingLeft: spacing.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  activityRow: { flexDirection: 'row' },
  timeline: { width: 32, alignItems: 'center', paddingTop: 4 },
  timelineDot: { width: 10, height: 10, borderRadius: 5, zIndex: 1 },
  timelineLine: { width: 2, flex: 1, backgroundColor: colors.neutral[200], marginTop: -1 },
  activityContent: { flex: 1, paddingBottom: 16, paddingLeft: 4 },
  activityContentBorder: { borderBottomWidth: 0 },
  activityTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  activityPoint: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, color: colors.text.primary },
  activityTypeBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  activityTypeText: { fontSize: 11, fontWeight: typography.fontWeight.semibold },
  activityTime: { fontSize: typography.fontSize.xs, color: colors.text.secondary, marginTop: 3 },

  // ─── VISITORS styles ───
  visitorsToolbar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: 10,
    backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border.light,
  },
  pendingInfo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pendingText: { fontSize: typography.fontSize.sm, color: colors.text.secondary },
  inviteButton: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#1B3A5C', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  inviteButtonText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, color: '#FFFFFF' },
  visitorsTabs: {
    flexDirection: 'row', backgroundColor: colors.white, paddingHorizontal: spacing.lg,
  },
  vTab: {
    flex: 1, paddingVertical: 14, alignItems: 'center',
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  vTabActive: { borderBottomColor: colors.primary[500] },
  vTabText: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.medium, color: colors.text.secondary },
  vTabTextActive: { color: colors.primary[500], fontWeight: typography.fontWeight.semibold },
  vSectionTitle: {
    fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary, marginBottom: spacing.md,
  },
  visitorCard: {
    backgroundColor: colors.white, borderRadius: 12, padding: spacing.md,
    flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  visitorAvatar: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary[50],
    justifyContent: 'center', alignItems: 'center', marginRight: spacing.md,
  },
  avatarText: { fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: colors.primary[500] },
  visitorInfo: { flex: 1 },
  visitorName: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: colors.text.primary },
  visitorMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  vStatusDot: { width: 8, height: 8, borderRadius: 4 },
  visitorStatus: { fontSize: typography.fontSize.sm, color: colors.text.secondary },
  visitorTime: { fontSize: typography.fontSize.sm, color: colors.text.secondary },
  plateBadge: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primary[50],
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, gap: 4, marginRight: spacing.sm,
  },
  plateText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.semibold, color: colors.primary[500] },
  moreButton: { padding: 4 },
  logCard: {
    backgroundColor: colors.white, borderRadius: 12, padding: spacing.md,
    flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, opacity: 0.7,
  },
  logTime: { fontSize: typography.fontSize.sm, color: colors.text.secondary, marginTop: 2 },
  expiredBadge: { backgroundColor: colors.neutral[100], paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  expiredText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.medium, color: colors.neutral[500] },
  emptyState: { alignItems: 'center', paddingVertical: spacing['3xl'] },
  emptyText: { fontSize: typography.fontSize.base, color: colors.neutral[400], marginTop: spacing.md },
});
