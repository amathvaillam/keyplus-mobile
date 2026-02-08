import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useInvitations, useTranslation } from '@/hooks';

export const VisitorsScreen = () => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const {
    activeInvitations,
    pendingInvitations,
    completedInvitations,
    isLoading,
  } = useInvitations();
  const [activeTab, setActiveTab] = useState<'active' | 'upcoming'>('active');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const allVisitors = activeTab === 'active' ? activeInvitations : pendingInvitations;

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
          <View style={styles.headerTitleRow}>
            <View style={styles.headerTitleLeft}>
              <Ionicons name="people-outline" size={24} color="#FFFFFF" />
              <Text style={styles.headerTitle}>{t('nav.visitors')}</Text>
            </View>
            <TouchableOpacity
              style={styles.inviteButton}
              onPress={() => navigation.navigate('CreateInvitation' as never)}
            >
              <Ionicons name="person-add" size={16} color="#FFFFFF" />
              <Text style={styles.inviteButtonText}>{t('dashboard.inviteVisitor').replace('\n', ' ')}</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>


        {/* Pending count */}
        <View style={styles.pendingBanner}>
          <Ionicons name="time-outline" size={16} color={colors.text.secondary} />
          <Text style={styles.pendingText}>
            {pendingInvitations.length} {t('invitations.pendingInvitations')}
          </Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'active' && styles.tabActive]}
            onPress={() => setActiveTab('active')}
          >
            <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
              {t('invitations.active')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'upcoming' && styles.tabActive]}
            onPress={() => setActiveTab('upcoming')}
          >
            <Text style={[styles.tabText, activeTab === 'upcoming' && styles.tabTextActive]}>
              {t('invitations.upcoming')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Visitors List */}
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {activeTab === 'active' && (
            <>
              <Text style={styles.sectionTitle}>{t('invitations.activeVisitors')}</Text>
              {activeInvitations.length > 0 ? (
                activeInvitations.map((inv) => (
                  <TouchableOpacity
                    key={inv.id}
                    style={styles.visitorCard}
                    onPress={() => navigation.navigate('InvitationDetails' as never, { id: inv.id } as never)}
                  >
                    <View style={styles.visitorAvatar}>
                      <Text style={styles.avatarText}>
                        {inv.visitorName?.charAt(0)?.toUpperCase() || 'V'}
                      </Text>
                    </View>
                    <View style={styles.visitorInfo}>
                      <Text style={styles.visitorName}>{inv.visitorName}</Text>
                      <View style={styles.visitorMeta}>
                        <View style={[styles.statusDot, { backgroundColor: colors.visitor.arrived }]} />
                        <Text style={styles.visitorStatus}>{t('dashboard.arrived')}</Text>
                        <Text style={styles.visitorTime}>
                          - Ends {inv.visitTimeEnd || '9:30 PM'}
                        </Text>
                      </View>
                    </View>
                    {inv.vehiclePlateNumber && (
                      <View style={styles.plateBadge}>
                        <Ionicons name="car-outline" size={12} color={colors.primary[500]} />
                        <Text style={styles.plateText}>{inv.vehiclePlateNumber}</Text>
                      </View>
                    )}
                    <TouchableOpacity style={styles.moreButton}>
                      <Ionicons name="ellipsis-horizontal" size={20} color={colors.neutral[400]} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.emptyState}>
                  <Ionicons name="people-outline" size={48} color={colors.neutral[300]} />
                  <Text style={styles.emptyText}>{t('invitations.noActiveVisitorsShort')}</Text>
                </View>
              )}
            </>
          )}

          {activeTab === 'upcoming' && (
            <>
              <Text style={styles.sectionTitle}>{t('invitations.upcomingVisits')}</Text>
              {pendingInvitations.length > 0 ? (
                pendingInvitations.map((inv) => (
                  <TouchableOpacity
                    key={inv.id}
                    style={styles.visitorCard}
                    onPress={() => navigation.navigate('InvitationDetails' as never, { id: inv.id } as never)}
                  >
                    <View style={styles.visitorAvatar}>
                      <Text style={styles.avatarText}>
                        {inv.visitorName?.charAt(0)?.toUpperCase() || 'V'}
                      </Text>
                    </View>
                    <View style={styles.visitorInfo}>
                      <Text style={styles.visitorName}>{inv.visitorName}</Text>
                      <View style={styles.visitorMeta}>
                        <View style={[styles.statusDot, { backgroundColor: colors.visitor.scheduled }]} />
                        <Text style={styles.visitorStatus}>{t('invitations.pending')}</Text>
                        <Text style={styles.visitorTime}>
                          | {new Date(inv.visitDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, {inv.visitTimeStart}
                        </Text>
                      </View>
                    </View>
                    {inv.vehiclePlateNumber && (
                      <View style={styles.plateBadge}>
                        <Ionicons name="car-outline" size={12} color={colors.primary[500]} />
                        <Text style={styles.plateText}>{inv.vehiclePlateNumber}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.emptyState}>
                  <Ionicons name="calendar-outline" size={48} color={colors.neutral[300]} />
                  <Text style={styles.emptyText}>{t('invitations.noUpcomingVisits')}</Text>
                </View>
              )}
            </>
          )}

          {/* Visitor Log */}
          {completedInvitations && completedInvitations.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>{t('invitations.visitorLog')}</Text>
              {completedInvitations.slice(0, 5).map((inv) => (
                <View key={inv.id} style={styles.logCard}>
                  <View style={styles.visitorAvatar}>
                    <Text style={styles.avatarText}>
                      {inv.visitorName?.charAt(0)?.toUpperCase() || 'V'}
                    </Text>
                  </View>
                  <View style={styles.visitorInfo}>
                    <Text style={styles.visitorName}>{inv.visitorName}</Text>
                    <Text style={styles.logTime}>
                      {new Date(inv.visitDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </Text>
                  </View>
                  <View style={styles.expiredBadge}>
                    <Text style={styles.expiredText}>{t('invitations.expired')}</Text>
                  </View>
                </View>
              ))}
            </>
          )}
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
    backgroundColor: colors.background.surface,
  },
  gradientHeader: {
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  inviteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  inviteButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: '#FFFFFF',
  },
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  pendingText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.primary[500],
  },
  tabText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  tabTextActive: {
    color: colors.primary[500],
    fontWeight: typography.fontWeight.semibold,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  visitorCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  visitorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary[500],
  },
  visitorInfo: {
    flex: 1,
  },
  visitorName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  visitorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  visitorStatus: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  visitorTime: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  plateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[50],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
    marginRight: spacing.sm,
  },
  plateText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary[500],
  },
  moreButton: {
    padding: 4,
  },
  logCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    opacity: 0.7,
  },
  logTime: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  expiredBadge: {
    backgroundColor: colors.neutral[100],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  expiredText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.neutral[500],
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[400],
    marginTop: spacing.md,
  },
});
