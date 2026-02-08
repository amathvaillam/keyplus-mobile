import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useRequests, useTranslation } from '@/hooks';
import { RequestCategory, MaintenanceRequest } from '@/types/request.types';

const CATEGORY_ICONS: Record<RequestCategory, string> = {
  maintenance: 'build-outline',
  security: 'shield-outline',
  cleanliness: 'sparkles-outline',
  other: 'ellipsis-horizontal-outline',
};

export const RequestsScreen = () => {
  const navigation = useNavigation();
  const { t, currentLanguage } = useTranslation();
  const { openRequests, inProgressRequests, resolvedRequests } = useRequests();

  const [activeTab, setActiveTab] = useState<'open' | 'in_progress' | 'resolved'>('open');
  const [categoryFilter, setCategoryFilter] = useState<RequestCategory | null>(null);

  const getTabData = (): MaintenanceRequest[] => {
    let data: MaintenanceRequest[] = [];
    switch (activeTab) {
      case 'open': data = openRequests; break;
      case 'in_progress': data = inProgressRequests; break;
      case 'resolved': data = resolvedRequests; break;
    }
    if (categoryFilter) {
      data = data.filter((r) => r.category === categoryFilter);
    }
    return data;
  };

  const filteredRequests = getTabData();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return { text: '#E8792B', bg: '#FEF3C7' };
      case 'in_progress': return { text: '#2563EB', bg: '#DBEAFE' };
      case 'resolved': return { text: '#16A34A', bg: '#DCFCE7' };
      default: return { text: colors.neutral[500], bg: colors.neutral[100] };
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#22C55E';
      default: return colors.neutral[400];
    }
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return t('requests.minsAgo', { count: mins });
    const hours = Math.floor(mins / 60);
    if (hours < 24) return t('requests.hoursAgo', { count: hours });
    const days = Math.floor(hours / 24);
    return t('requests.daysAgo', { count: days });
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'submitted': return t('requests.submitted');
      case 'in_progress': return t('requests.inProgress');
      case 'resolved': return t('requests.resolved');
      default: return status;
    }
  };

  const getCategoryLabel = (cat: RequestCategory) => {
    return t(`requests.${cat}`);
  };

  const categories: RequestCategory[] = ['maintenance', 'security', 'cleanliness', 'other'];

  const emptyMessage = activeTab === 'open'
    ? t('requests.noOpen')
    : activeTab === 'in_progress'
    ? t('requests.noInProgress')
    : t('requests.noResolved');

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
            <View style={styles.headerTitleLeft}>
              <Ionicons name="document-text-outline" size={24} color="#FFFFFF" />
              <Text style={styles.headerTitle}>{t('requests.title')}</Text>
            </View>
            <TouchableOpacity
              style={styles.newRequestBtn}
              onPress={() => navigation.navigate('CreateRequest' as never)}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={styles.newRequestBtnText}>{t('requests.newRequest')}</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Tabs */}
        <View style={styles.tabs}>
          {(['open', 'in_progress', 'resolved'] as const).map((tab) => {
            const count = tab === 'open' ? openRequests.length
              : tab === 'in_progress' ? inProgressRequests.length
              : resolvedRequests.length;
            const isActive = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, isActive && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tab === 'open' ? t('requests.open') : tab === 'in_progress' ? t('requests.inProgress') : t('requests.resolved')}
                  {` (${count})`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Category Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll} contentContainerStyle={styles.filtersRow}>
          {categories.map((cat) => {
            const isActive = categoryFilter === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
                onPress={() => setCategoryFilter(isActive ? null : cat)}
              >
                <Ionicons
                  name={CATEGORY_ICONS[cat] as any}
                  size={14}
                  color={isActive ? '#FFFFFF' : colors.primary[500]}
                />
                <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                  {getCategoryLabel(cat)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Request Cards */}
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {filteredRequests.length > 0 ? (
            filteredRequests.map((req) => {
              const statusCfg = getStatusColor(req.status);
              return (
                <View key={req.id} style={styles.requestCard}>
                  {/* Image */}
                  {req.image && (
                    <Image source={{ uri: req.image }} style={styles.requestImage} />
                  )}

                  <View style={styles.requestBody}>
                    {/* Title row */}
                    <View style={styles.requestTitleRow}>
                      <Text style={styles.requestTicket}>{req.ticketNumber}</Text>
                      <Text style={styles.requestTitle}>{req.title}</Text>
                    </View>

                    {/* Category + time */}
                    <View style={styles.requestMeta}>
                      <View style={styles.categoryBadge}>
                        <Ionicons name={CATEGORY_ICONS[req.category] as any} size={12} color={colors.primary[500]} />
                        <Text style={styles.categoryBadgeText}>{getCategoryLabel(req.category)}</Text>
                      </View>
                      <Text style={styles.requestTime}>{timeAgo(req.createdAt)}</Text>
                    </View>

                    {/* Status badge */}
                    <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
                      <Text style={[styles.statusBadgeText, { color: statusCfg.text }]}>
                        {getStatusLabel(req.status).toUpperCase()}
                      </Text>
                    </View>

                    {/* Timeline mini */}
                    <View style={styles.timelineMini}>
                      <View style={[styles.timelineDot, { backgroundColor: '#E8792B' }]} />
                      <View style={[styles.timelineLine, req.status !== 'submitted' && styles.timelineLineActive]} />
                      <View style={[styles.timelineDot, req.status !== 'submitted' ? { backgroundColor: '#2563EB' } : { backgroundColor: colors.neutral[300] }]} />
                      <View style={[styles.timelineLine, req.status === 'resolved' && styles.timelineLineActive]} />
                      <View style={[styles.timelineDot, req.status === 'resolved' ? { backgroundColor: '#16A34A' } : { backgroundColor: colors.neutral[300] }]} />
                      <View style={styles.timelineLabels}>
                        <Text style={styles.timelineLabel}>{t('requests.submitted')}</Text>
                        <Text style={styles.timelineLabel}>{t('requests.inProgress')}</Text>
                        <Text style={styles.timelineLabel}>{t('requests.resolved')}</Text>
                      </View>
                    </View>

                    {/* SLA + Priority */}
                    <View style={styles.infoRow}>
                      {req.scheduledDate && (
                        <View style={styles.infoChip}>
                          <Ionicons name="calendar-outline" size={12} color={colors.text.secondary} />
                          <Text style={styles.infoChipText}>
                            {t('requests.scheduled')}: {req.scheduledTime || ''}
                          </Text>
                        </View>
                      )}
                      <View style={styles.infoChip}>
                        <Ionicons name="time-outline" size={12} color={colors.text.secondary} />
                        <Text style={styles.infoChipText}>
                          {t('requests.sla')}: {t('requests.slaResolution', { hours: req.slaHours })}
                        </Text>
                      </View>
                      <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(req.priority) }]} />
                    </View>

                    {/* View Button */}
                    <TouchableOpacity
                      style={styles.viewBtn}
                      onPress={() => navigation.navigate('RequestDetails' as never, { id: req.id } as never)}
                    >
                      <Text style={styles.viewBtnText}>{t('requests.viewRequest')}</Text>
                      <Ionicons name="arrow-forward" size={16} color={colors.primary[500]} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={48} color={colors.neutral[300]} />
              <Text style={styles.emptyText}>{emptyMessage}</Text>
            </View>
          )}

          <View style={{ height: spacing.xl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1B3A5C' },
  container: { flex: 1, backgroundColor: colors.gray[50] },

  gradientHeader: {
    paddingTop: 16, paddingBottom: 20, paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitleLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerTitle: { fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
  newRequestBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#E8792B', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  newRequestBtnText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },

  // Tabs
  tabs: {
    flexDirection: 'row', backgroundColor: colors.white,
    borderBottomWidth: 1, borderBottomColor: colors.border.light,
  },
  tab: {
    flex: 1, alignItems: 'center', paddingVertical: 12,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: colors.primary[500] },
  tabText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.medium, color: colors.text.secondary },
  tabTextActive: { color: colors.primary[500], fontWeight: typography.fontWeight.bold },

  // Filters
  filtersScroll: { maxHeight: 50, backgroundColor: colors.white },
  filtersRow: { paddingHorizontal: spacing.lg, paddingVertical: 10, gap: 8 },
  filterChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1.5, borderColor: colors.primary[200], backgroundColor: colors.white,
  },
  filterChipActive: { backgroundColor: colors.primary[500], borderColor: colors.primary[500] },
  filterChipText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.semibold, color: colors.primary[500] },
  filterChipTextActive: { color: '#FFFFFF' },

  scrollView: { flex: 1 },
  content: { padding: spacing.lg },

  // Request Card
  requestCard: {
    backgroundColor: colors.white, borderRadius: 16, overflow: 'hidden', marginBottom: spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  requestImage: { width: '100%', height: 160, resizeMode: 'cover' },
  requestBody: { padding: spacing.md },
  requestTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  requestTicket: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: colors.primary[500] },
  requestTitle: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, color: colors.text.primary, flex: 1 },
  requestMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  categoryBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.primary[50], paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10,
  },
  categoryBadgeText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.semibold, color: colors.primary[500] },
  requestTime: { fontSize: typography.fontSize.xs, color: colors.neutral[400] },

  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, marginBottom: 12 },
  statusBadgeText: { fontSize: 10, fontWeight: typography.fontWeight.bold, letterSpacing: 0.5 },

  // Timeline mini
  timelineMini: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, paddingHorizontal: 4, position: 'relative' },
  timelineDot: { width: 10, height: 10, borderRadius: 5 },
  timelineLine: { flex: 1, height: 2, backgroundColor: colors.neutral[200], marginHorizontal: 4 },
  timelineLineActive: { backgroundColor: colors.primary[400] },
  timelineLabels: {
    position: 'absolute', top: 14, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between',
  },
  timelineLabel: { fontSize: 8, color: colors.neutral[400], textAlign: 'center' },

  // Info
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 10, flexWrap: 'wrap' },
  infoChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.gray[50], paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  infoChipText: { fontSize: 10, color: colors.text.secondary },
  priorityDot: { width: 8, height: 8, borderRadius: 4, marginLeft: 'auto' },

  // View Button
  viewBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderWidth: 1.5, borderColor: colors.primary[500], borderRadius: 12,
    paddingVertical: 10, marginTop: 4,
  },
  viewBtnText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: colors.primary[500] },

  // Empty
  emptyState: { alignItems: 'center', paddingVertical: spacing['3xl'] },
  emptyText: { fontSize: typography.fontSize.base, color: colors.neutral[400], marginTop: spacing.md },
});
