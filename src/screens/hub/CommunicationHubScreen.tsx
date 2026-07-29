import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useAnnouncements, useTranslation, useRequests } from '@/hooks';
import { AnnouncementCategory, Announcement } from '@/types/announcement.types';

const CATEGORY_ICONS: Record<AnnouncementCategory, string> = {
  security: 'shield-outline',
  maintenance: 'build-outline',
  community: 'people-outline',
  events: 'calendar-outline',
  general: 'megaphone-outline',
  poll: 'bar-chart-outline',
};

const CATEGORY_COLORS: Record<AnnouncementCategory, string> = {
  security: '#EF4444',
  maintenance: '#F59E0B',
  community: '#2563EB',
  events: '#8B5CF6',
  general: '#6B7280',
  poll: '#6366F1',
};

export const CommunicationHubScreen = () => {
  const navigation = useNavigation();
  const { t, currentLanguage } = useTranslation();
  const { announcements, unreadCount, toggleLike, votePoll, isLoading, refetch } = useAnnouncements();
  const { requests, isLoading: loadingRequests, refetch: refetchRequests } = useRequests();

  const [mainTab, setMainTab] = useState<'inbox' | 'chat'>('inbox');
  const [subTab, setSubTab] = useState<'all' | 'announcements' | 'polls'>('all');
  const [categoryFilter, setCategoryFilter] = useState<AnnouncementCategory | null>(null);

  // Conversations = requests that have messages, sorted by last message date
  const conversations = useMemo(() => {
    return (requests ?? [])
      .filter((r) => r.messages && r.messages.length > 0)
      .sort((a, b) => {
        const lastA = a.messages[a.messages.length - 1]?.createdAt || a.createdAt;
        const lastB = b.messages[b.messages.length - 1]?.createdAt || b.createdAt;
        return new Date(lastB).getTime() - new Date(lastA).getTime();
      });
  }, [requests]);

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
          <Text style={styles.authorText}>{item.authorName}</Text>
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
              const isVoted = item.poll!.userVote === opt.id;
              const hasVoted = !!item.poll!.userVote;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.pollOption, isVoted && styles.pollOptionVoted]}
                  onPress={() => !hasVoted && votePoll(item.id, opt.id)}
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
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.docButton}
                onPress={() => navigation.navigate('GedDocuments' as never)}
                activeOpacity={0.7}
              >
                <Ionicons name="folder-open-outline" size={20} color="#FFFFFF" />
              </TouchableOpacity>
              {unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{unreadCount}</Text>
                </View>
              )}
            </View>
          </View>
        </LinearGradient>

        {/* Main tabs: Inbox / Chat */}
        <View style={styles.mainTabs}>
          <TouchableOpacity
            style={[styles.mainTab, mainTab === 'inbox' && styles.mainTabActive]}
            onPress={() => setMainTab('inbox')}
          >
            <Text style={[styles.mainTabText, mainTab === 'inbox' && styles.mainTabTextActive]}>{t('hub.inbox')}</Text>
            {unreadCount > 0 && (
              <View style={styles.mainTabBadge}>
                <Text style={styles.mainTabBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.mainTab, mainTab === 'chat' && styles.mainTabActive]}
            onPress={() => setMainTab('chat')}
          >
            <Text style={[styles.mainTabText, mainTab === 'chat' && styles.mainTabTextActive]}>{t('hub.chat')}</Text>
            {conversations.length > 0 && (
              <View style={styles.mainTabBadge}>
                <Text style={styles.mainTabBadgeText}>{conversations.length}</Text>
              </View>
            )}
          </TouchableOpacity>
          {mainTab === 'chat' && (
            <TouchableOpacity
              style={styles.newChatBtn}
              onPress={() => navigation.navigate('Requests' as never, { screen: 'CreateRequest' } as never)}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.newChatBtnText}>{t('requests.newRequest')}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Inbox: Sub tabs + Announcements */}
        {mainTab === 'inbox' && (
          <>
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

            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.content}
              refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} />}
            >
              {isLoading && !announcements.length ? (
                <View style={styles.emptyState}>
                  <ActivityIndicator size="large" color={colors.primary[500]} />
                </View>
              ) : sorted.length > 0 ? (
                sorted.map(renderCard)
              ) : (
                <View style={styles.emptyState}>
                  <Ionicons name="megaphone-outline" size={48} color={colors.neutral[300]} />
                  <Text style={styles.emptyText}>{t('hub.noAnnouncements')}</Text>
                </View>
              )}
              <View style={{ height: spacing.xl }} />
            </ScrollView>
          </>
        )}

        {/* Chat: Request conversations */}
        {mainTab === 'chat' && (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={false} onRefresh={refetchRequests} />}
          >
            {loadingRequests && !requests.length ? (
              <View style={styles.emptyState}>
                <ActivityIndicator size="large" color={colors.primary[500]} />
              </View>
            ) : conversations.length > 0 ? (
              conversations.map((req) => {
                const lastMsg = req.messages[req.messages.length - 1];
                const hasStaffReply = req.messages.some((m) => m.isStaff);
                const statusColor = req.status === 'RESOLVED' || req.status === 'CLOSED' ? '#16A34A'
                  : req.status === 'IN_PROGRESS' || req.status === 'WAITING_PARTS' ? '#E8792B'
                  : '#1B3A5C';

                return (
                  <TouchableOpacity
                    key={req.id}
                    style={styles.convCard}
                    onPress={() => navigation.navigate('Requests' as never, { screen: 'RequestDetails', params: { id: req.id } } as never)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.convRow}>
                      {/* Status icon */}
                      <View style={[styles.convIconCircle, { backgroundColor: statusColor + '15' }]}>
                        <Ionicons
                          name={hasStaffReply ? 'chatbubbles' : 'chatbubble-ellipses-outline'}
                          size={20}
                          color={statusColor}
                        />
                      </View>

                      {/* Content */}
                      <View style={styles.convInfo}>
                        <View style={styles.convTitleRow}>
                          <Text style={styles.convTitle} numberOfLines={1}>{req.title}</Text>
                          <Text style={styles.convTime}>{timeAgo(lastMsg.createdAt)}</Text>
                        </View>

                        <Text style={styles.convTicket}>{t(`requests.type_${req.type}`)} · {t(`requests.${req.status?.toLowerCase() || 'open'}`)}</Text>

                        <View style={styles.convLastMsg}>
                          {lastMsg.isStaff && (
                            <View style={styles.convStaffDot} />
                          )}
                          <Text style={[styles.convMsgText, lastMsg.isStaff && styles.convMsgStaff]} numberOfLines={1}>
                            {lastMsg.isStaff ? `${lastMsg.author?.name}: ` : ''}{lastMsg.content}
                          </Text>
                        </View>
                      </View>

                      {/* Message count */}
                      <View style={styles.convCountWrap}>
                        <Text style={styles.convCount}>{req.messages.length}</Text>
                        <Ionicons name="chatbubble-outline" size={10} color="#94A3B8" />
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="chatbubbles-outline" size={48} color={colors.neutral[300]} />
                <Text style={styles.emptyText}>{t('requests.noMessages')}</Text>
                <TouchableOpacity
                  style={styles.emptyAction}
                  onPress={() => navigation.navigate('Requests' as never, { screen: 'CreateRequest' } as never)}
                >
                  <Ionicons name="add-circle-outline" size={18} color={colors.primary[500]} />
                  <Text style={styles.emptyActionText}>{t('requests.newRequest')}</Text>
                </TouchableOpacity>
              </View>
            )}
            <View style={{ height: spacing.xl }} />
          </ScrollView>
        )}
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
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  docButton: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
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
  mainTab: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  mainTabActive: { borderBottomColor: colors.primary[500] },
  mainTabText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium, color: colors.text.secondary },
  mainTabTextActive: { color: colors.primary[500], fontWeight: typography.fontWeight.bold },
  mainTabBadge: {
    minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.primary[500],
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4,
  },
  mainTabBadgeText: { fontSize: 10, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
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

  // Conversation cards
  convCard: {
    backgroundColor: colors.white, borderRadius: 14, padding: 14, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
    borderWidth: 1, borderColor: colors.neutral[100],
  },
  convRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  convIconCircle: {
    width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center',
  },
  convInfo: { flex: 1 },
  convTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  convTitle: {
    flex: 1, fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: colors.text.primary,
  },
  convTime: { fontSize: typography.fontSize.xs, color: colors.neutral[400] },
  convTicket: { fontSize: 11, color: colors.neutral[400], marginBottom: 4 },
  convLastMsg: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  convStaffDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#16A34A' },
  convMsgText: {
    flex: 1, fontSize: typography.fontSize.xs, color: colors.text.secondary,
  },
  convMsgStaff: { fontWeight: typography.fontWeight.medium, color: '#16A34A' },
  convCountWrap: { alignItems: 'center', gap: 2 },
  convCount: { fontSize: 12, fontWeight: typography.fontWeight.bold, color: '#94A3B8' },

  // Empty
  emptyState: { alignItems: 'center', paddingVertical: spacing['3xl'], gap: 4 },
  emptyText: { fontSize: typography.fontSize.base, color: colors.neutral[400], marginTop: spacing.sm },
  emptyAction: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.md,
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12,
    backgroundColor: colors.primary[50],
  },
  emptyActionText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, color: colors.primary[500] },
});
