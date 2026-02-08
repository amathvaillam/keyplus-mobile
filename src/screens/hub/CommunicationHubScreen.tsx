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
import { useAnnouncements, useTranslation } from '@/hooks';
import { AnnouncementCategory, Announcement } from '@/types/announcement.types';

const CATEGORY_ICONS: Record<AnnouncementCategory, string> = {
  security: 'shield-outline',
  maintenance: 'build-outline',
  community: 'people-outline',
  events: 'calendar-outline',
};

const CATEGORY_COLORS: Record<AnnouncementCategory, string> = {
  security: '#EF4444',
  maintenance: '#F59E0B',
  community: '#2563EB',
  events: '#8B5CF6',
};

export const CommunicationHubScreen = () => {
  const navigation = useNavigation();
  const { t, currentLanguage } = useTranslation();
  const { announcements, unreadCount, toggleLike, votePoll } = useAnnouncements();

  const [subTab, setSubTab] = useState<'all' | 'announcements' | 'polls'>('all');
  const [categoryFilter, setCategoryFilter] = useState<AnnouncementCategory | null>(null);

  const filteredAnnouncements = announcements.filter((a) => {
    if (subTab === 'polls' && !a.poll) return false;
    if (subTab === 'announcements' && a.poll) return false;
    if (categoryFilter && a.category !== categoryFilter) return false;
    return true;
  });

  // Sort: pinned first, then by date
  const sorted = [...filteredAnnouncements].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime();
  });

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
  };

  const categories: AnnouncementCategory[] = ['security', 'maintenance', 'community', 'events'];

  const renderCard = (item: Announcement) => {
    const catColor = CATEGORY_COLORS[item.category];

    return (
      <TouchableOpacity
        key={item.id}
        style={[styles.card, item.isPinned && styles.cardPinned]}
        onPress={() => navigation.navigate('AnnouncementDetails' as never, { id: item.id } as never)}
        activeOpacity={0.8}
      >
        {/* Pinned badge */}
        {item.isPinned && (
          <View style={styles.pinnedBadge}>
            <Ionicons name="pin" size={10} color={colors.primary[500]} />
            <Text style={styles.pinnedText}>{t('hub.pinned')}</Text>
          </View>
        )}

        {/* Title row */}
        <View style={styles.cardTitleRow}>
          <View style={[styles.categoryDot, { backgroundColor: catColor }]} />
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          {item.isNew && (
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>{t('hub.new')}</Text>
            </View>
          )}
          <Text style={styles.cardTime}>{timeAgo(item.publishDate)}</Text>
        </View>

        {/* Author */}
        <View style={styles.authorRow}>
          <Ionicons name={CATEGORY_ICONS[item.category] as any} size={14} color={catColor} />
          <Text style={styles.authorText}>{item.author}</Text>
        </View>

        {/* Message preview */}
        <Text style={styles.cardMessage} numberOfLines={2}>{item.message}</Text>

        {/* Image */}
        {item.image && (
          <Image source={{ uri: item.image }} style={styles.cardImage} />
        )}

        {/* Poll */}
        {item.poll && (
          <View style={styles.pollContainer}>
            {item.poll.options.map((opt) => {
              const isVoted = item.poll!.userVote === opt.label;
              const hasVoted = !!item.poll!.userVote;
              return (
                <TouchableOpacity
                  key={opt.label}
                  style={[styles.pollOption, isVoted && styles.pollOptionVoted]}
                  onPress={() => !hasVoted && votePoll(item.id, opt.label)}
                  disabled={hasVoted}
                  activeOpacity={0.7}
                >
                  {hasVoted && (
                    <View style={[styles.pollBar, { width: `${opt.percentage}%` }]} />
                  )}
                  <Text style={[styles.pollLabel, isVoted && styles.pollLabelVoted]}>{opt.label}</Text>
                  {hasVoted && (
                    <Text style={styles.pollPercent}>{opt.percentage}%</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Attachments hint */}
        {item.attachments.length > 0 && (
          <View style={styles.attachmentRow}>
            <Ionicons name="document-attach-outline" size={14} color={colors.neutral[400]} />
            <Text style={styles.attachmentText}>{item.attachments[0].name}</Text>
          </View>
        )}

        {/* Footer: likes, comments */}
        <View style={styles.cardFooter}>
          <TouchableOpacity
            style={styles.footerAction}
            onPress={() => toggleLike(item.id)}
          >
            <Ionicons
              name={item.isLiked ? 'heart' : 'heart-outline'}
              size={18}
              color={item.isLiked ? '#EF4444' : colors.neutral[400]}
            />
            <Text style={styles.footerCount}>{item.likesCount}</Text>
          </TouchableOpacity>
          <View style={styles.footerAction}>
            <Ionicons name="chatbubble-outline" size={16} color={colors.neutral[400]} />
            <Text style={styles.footerCount}>{t('hub.comments')} {item.commentsCount}</Text>
          </View>
          {item.isAcknowledged && (
            <View style={styles.respondedBadge}>
              <Ionicons name="checkmark-circle" size={14} color="#16A34A" />
              <Text style={styles.respondedText}>{t('hub.responded')}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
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
            <View style={styles.headerTitleLeft}>
              <Ionicons name="chatbubbles-outline" size={24} color="#FFFFFF" />
              <Text style={styles.headerTitle}>{t('hub.title')}</Text>
            </View>
            {unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>{unreadCount}</Text>
              </View>
            )}
          </View>
        </LinearGradient>

        {/* Main tabs: Inbox / Chat */}
        <View style={styles.mainTabs}>
          <TouchableOpacity style={[styles.mainTab, styles.mainTabActive]}>
            <Text style={[styles.mainTabText, styles.mainTabTextActive]}>{t('hub.inbox')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.mainTab}>
            <Text style={styles.mainTabText}>{t('hub.chat')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.newChatBtn}>
            <Ionicons name="add" size={16} color="#FFFFFF" />
            <Text style={styles.newChatBtnText}>{t('hub.newChat')}</Text>
          </TouchableOpacity>
        </View>

        {/* Sub tabs: All / Announcements / Polls */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subTabsScroll} contentContainerStyle={styles.subTabsRow}>
          {(['all', 'announcements', 'polls'] as const).map((tab) => {
            const isActive = subTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.subTab, isActive && styles.subTabActive]}
                onPress={() => setSubTab(tab)}
              >
                <Ionicons
                  name={tab === 'all' ? 'grid-outline' : tab === 'announcements' ? 'megaphone-outline' : 'bar-chart-outline'}
                  size={14}
                  color={isActive ? colors.primary[500] : colors.neutral[400]}
                />
                <Text style={[styles.subTabText, isActive && styles.subTabTextActive]}>
                  {t(`hub.${tab}`)}
                </Text>
              </TouchableOpacity>
            );
          })}

          {/* Category filter chips */}
          <View style={styles.chipDivider} />
          {categories.map((cat) => {
            const isActive = categoryFilter === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, isActive && { backgroundColor: CATEGORY_COLORS[cat] }]}
                onPress={() => setCategoryFilter(isActive ? null : cat)}
              >
                <Text style={[styles.catChipText, isActive && { color: '#FFFFFF' }]}>
                  {t(`hub.${cat}`)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Cards */}
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {sorted.length > 0 ? (
            sorted.map(renderCard)
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="megaphone-outline" size={48} color={colors.neutral[300]} />
              <Text style={styles.emptyText}>{t('hub.noAnnouncements')}</Text>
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
  unreadBadge: {
    backgroundColor: '#EF4444', width: 24, height: 24, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  unreadText: { fontSize: 11, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },

  // Main tabs
  mainTabs: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white,
    borderBottomWidth: 1, borderBottomColor: colors.border.light, paddingHorizontal: spacing.md,
  },
  mainTab: { paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  mainTabActive: { borderBottomColor: colors.primary[500] },
  mainTabText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium, color: colors.text.secondary },
  mainTabTextActive: { color: colors.primary[500], fontWeight: typography.fontWeight.bold },
  newChatBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto',
    backgroundColor: colors.primary[500], paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
  },
  newChatBtnText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },

  // Sub tabs
  subTabsScroll: { maxHeight: 48, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border.light },
  subTabsRow: { paddingHorizontal: spacing.md, alignItems: 'center', gap: 6, paddingVertical: 8 },
  subTab: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
    backgroundColor: colors.gray[50],
  },
  subTabActive: { backgroundColor: colors.primary[50] },
  subTabText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.medium, color: colors.neutral[400] },
  subTabTextActive: { color: colors.primary[500], fontWeight: typography.fontWeight.bold },
  chipDivider: { width: 1, height: 20, backgroundColor: colors.neutral[200], marginHorizontal: 4 },
  catChip: {
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12,
    backgroundColor: colors.neutral[100],
  },
  catChipText: { fontSize: 10, fontWeight: typography.fontWeight.bold, color: colors.neutral[500] },

  scrollView: { flex: 1 },
  content: { padding: spacing.lg },

  // Card
  card: {
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.md, marginBottom: spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardPinned: { borderLeftWidth: 3, borderLeftColor: colors.primary[500] },
  pinnedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6,
  },
  pinnedText: { fontSize: 10, fontWeight: typography.fontWeight.bold, color: colors.primary[500] },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  categoryDot: { width: 8, height: 8, borderRadius: 4 },
  cardTitle: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, color: colors.text.primary, flex: 1 },
  newBadge: { backgroundColor: '#E8792B', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  newBadgeText: { fontSize: 9, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
  cardTime: { fontSize: typography.fontSize.xs, color: colors.neutral[400] },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  authorText: { fontSize: typography.fontSize.xs, color: colors.neutral[500] },
  cardMessage: { fontSize: typography.fontSize.sm, color: colors.text.secondary, lineHeight: 20, marginBottom: 10 },
  cardImage: { width: '100%', height: 150, borderRadius: 12, marginBottom: 10, resizeMode: 'cover' },

  // Poll
  pollContainer: { gap: 8, marginBottom: 10 },
  pollOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10,
    borderWidth: 1.5, borderColor: colors.primary[200], backgroundColor: colors.white,
    overflow: 'hidden', position: 'relative',
  },
  pollOptionVoted: { borderColor: colors.primary[500] },
  pollBar: {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    backgroundColor: colors.primary[50], borderRadius: 10,
  },
  pollLabel: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, color: colors.text.primary, zIndex: 1 },
  pollLabelVoted: { color: colors.primary[600] },
  pollPercent: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: colors.primary[500], zIndex: 1 },

  // Attachments
  attachmentRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  attachmentText: { fontSize: typography.fontSize.xs, color: colors.neutral[400] },

  // Footer
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.neutral[100] },
  footerAction: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerCount: { fontSize: typography.fontSize.xs, color: colors.neutral[500] },
  respondedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' },
  respondedText: { fontSize: typography.fontSize.xs, color: '#16A34A', fontWeight: typography.fontWeight.semibold },

  // Empty
  emptyState: { alignItems: 'center', paddingVertical: spacing['3xl'] },
  emptyText: { fontSize: typography.fontSize.base, color: colors.neutral[400], marginTop: spacing.md },
});
