import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useAnnouncements, useTranslation } from '@/hooks';
import { AnnouncementCategory } from '@/types/announcement.types';

type DetailsRoute = RouteProp<{ AnnouncementDetails: { id: string } }, 'AnnouncementDetails'>;

const CATEGORY_COLORS: Record<AnnouncementCategory, string> = {
  security: '#EF4444',
  maintenance: '#F59E0B',
  community: '#2563EB',
  events: '#8B5CF6',
};

const CATEGORY_ICONS: Record<AnnouncementCategory, string> = {
  security: 'shield-outline',
  maintenance: 'build-outline',
  community: 'people-outline',
  events: 'calendar-outline',
};

export const AnnouncementDetailsScreen = () => {
  const route = useRoute<DetailsRoute>();
  const navigation = useNavigation();
  const { t, currentLanguage } = useTranslation();
  const { getAnnouncementById, markAsRead, acknowledge, toggleLike, votePoll } = useAnnouncements();

  const announcement = getAnnouncementById(route.params.id);

  // Mark as read on view
  React.useEffect(() => {
    if (announcement && !announcement.isRead) {
      markAsRead(announcement.id);
    }
  }, [announcement?.id]);

  if (!announcement) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{t('common.notFound')}</Text>
        <TouchableOpacity style={styles.backBtnAlt} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnAltText}>{t('common.ok')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const catColor = CATEGORY_COLORS[announcement.category];
  const locale = currentLanguage === 'fr' ? 'fr-FR' : 'en-US';
  const publishDate = new Date(announcement.publishDate).toLocaleDateString(locale, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  const handleAcknowledge = () => {
    acknowledge(announcement.id);
    showAlert(t('common.success'), t('hub.acknowledged'));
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
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle} numberOfLines={1}>{announcement.title}</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Hero Image */}
          {announcement.image && (
            <Image source={{ uri: announcement.image }} style={styles.heroImage} />
          )}

          {/* Category + pinned badges */}
          <View style={styles.badgeRow}>
            <View style={[styles.categoryBadge, { backgroundColor: catColor }]}>
              <Ionicons name={CATEGORY_ICONS[announcement.category] as any} size={12} color="#FFFFFF" />
              <Text style={styles.categoryBadgeText}>{t(`hub.${announcement.category}`)}</Text>
            </View>
            {announcement.isPinned && (
              <View style={styles.pinnedTag}>
                <Ionicons name="pin" size={12} color={colors.primary[500]} />
                <Text style={styles.pinnedTagText}>{t('hub.pinned')}</Text>
              </View>
            )}
          </View>

          {/* Title */}
          <Text style={styles.title}>{announcement.title}</Text>

          {/* Publish info */}
          <View style={styles.publishRow}>
            <Ionicons name="time-outline" size={14} color={colors.neutral[400]} />
            <Text style={styles.publishText}>{t('hub.publishedOn')} {publishDate}</Text>
          </View>
          <View style={styles.publishRow}>
            <Ionicons name="person-outline" size={14} color={colors.neutral[400]} />
            <Text style={styles.publishText}>{t('hub.by')} {announcement.author}</Text>
          </View>

          {/* Message */}
          <View style={styles.card}>
            <Text style={styles.messageText}>{announcement.message}</Text>
          </View>

          {/* Poll */}
          {announcement.poll && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{announcement.poll.question}</Text>
              <View style={styles.pollContainer}>
                {announcement.poll.options.map((opt) => {
                  const isVoted = announcement.poll!.userVote === opt.label;
                  const hasVoted = !!announcement.poll!.userVote;
                  return (
                    <TouchableOpacity
                      key={opt.label}
                      style={[styles.pollOption, isVoted && styles.pollOptionVoted]}
                      onPress={() => !hasVoted && votePoll(announcement.id, opt.label)}
                      disabled={hasVoted}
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
                <Text style={styles.totalVotes}>{t('hub.totalVotes', { count: announcement.poll.totalVotes })}</Text>
              </View>
            </View>
          )}

          {/* Attachments */}
          {announcement.attachments.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{t('hub.attachments')}</Text>
              {announcement.attachments.map((att) => (
                <View key={att.id} style={styles.attachmentItem}>
                  <Ionicons
                    name={att.type === 'pdf' ? 'document-text-outline' : att.type === 'image' ? 'image-outline' : 'document-outline'}
                    size={20}
                    color={colors.primary[500]}
                  />
                  <Text style={styles.attachmentName}>{att.name}</Text>
                  <Ionicons name="download-outline" size={18} color={colors.neutral[400]} />
                </View>
              ))}
            </View>
          )}

          {/* Like / Comment bar */}
          <View style={styles.actionsCard}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => toggleLike(announcement.id)}
            >
              <Ionicons
                name={announcement.isLiked ? 'heart' : 'heart-outline'}
                size={22}
                color={announcement.isLiked ? '#EF4444' : colors.neutral[400]}
              />
              <Text style={styles.actionCount}>{announcement.likesCount}</Text>
            </TouchableOpacity>
            <View style={styles.actionBtn}>
              <Ionicons name="chatbubble-outline" size={20} color={colors.neutral[400]} />
              <Text style={styles.actionCount}>{announcement.commentsCount} {t('hub.comments')}</Text>
            </View>
            <TouchableOpacity style={styles.shareBtn}>
              <Ionicons name="share-outline" size={20} color={colors.primary[500]} />
            </TouchableOpacity>
          </View>

          {/* Acknowledgement */}
          {announcement.requiresAcknowledgement && (
            <View style={styles.ackCard}>
              {announcement.isAcknowledged ? (
                <View style={styles.ackDone}>
                  <Ionicons name="checkmark-circle" size={24} color="#16A34A" />
                  <Text style={styles.ackDoneText}>{t('hub.acknowledged')}</Text>
                </View>
              ) : (
                <>
                  <Text style={styles.ackLabel}>{t('hub.acknowledgementRequired')}</Text>
                  <TouchableOpacity style={styles.ackBtn} onPress={handleAcknowledge}>
                    <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
                    <Text style={styles.ackBtnText}>{t('hub.acknowledge')}</Text>
                  </TouchableOpacity>
                </>
              )}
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
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50], gap: spacing.md },
  errorText: { fontSize: typography.fontSize.lg, color: colors.text.secondary },
  backBtnAlt: { backgroundColor: colors.primary[500], paddingHorizontal: spacing.xl, paddingVertical: spacing.sm, borderRadius: 12 },
  backBtnAltText: { color: '#FFFFFF', fontWeight: typography.fontWeight.semibold },

  gradientHeader: {
    paddingTop: 16, paddingBottom: 20, paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: '#FFFFFF', flex: 1, textAlign: 'center' },
  placeholder: { width: 40 },

  scrollView: { flex: 1 },
  content: { padding: spacing.lg },

  heroImage: { width: '100%', height: 200, borderRadius: 16, marginBottom: spacing.md, resizeMode: 'cover' },

  // Badges
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: spacing.sm },
  categoryBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12,
  },
  categoryBadgeText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
  pinnedTag: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pinnedTagText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.semibold, color: colors.primary[500] },

  title: { fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, color: colors.text.primary, marginBottom: spacing.sm },

  publishRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  publishText: { fontSize: typography.fontSize.xs, color: colors.neutral[400] },

  // Card
  card: {
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.lg, marginTop: spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  cardTitle: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, color: colors.text.primary, marginBottom: spacing.md },
  messageText: { fontSize: typography.fontSize.base, color: colors.text.secondary, lineHeight: 24 },

  // Poll
  pollContainer: { gap: 8 },
  pollOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12,
    borderWidth: 1.5, borderColor: colors.primary[200], position: 'relative', overflow: 'hidden',
  },
  pollOptionVoted: { borderColor: colors.primary[500] },
  pollBar: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: colors.primary[50], borderRadius: 12 },
  pollLabel: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, color: colors.text.primary, zIndex: 1 },
  pollLabelVoted: { color: colors.primary[600] },
  pollPercent: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: colors.primary[500], zIndex: 1 },
  totalVotes: { fontSize: typography.fontSize.xs, color: colors.neutral[400], textAlign: 'center', marginTop: 4 },

  // Attachments
  attachmentItem: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.neutral[100],
  },
  attachmentName: { flex: 1, fontSize: typography.fontSize.sm, color: colors.text.primary },

  // Actions
  actionsCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: 16,
    padding: spacing.md, marginTop: spacing.md, gap: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionCount: { fontSize: typography.fontSize.sm, color: colors.neutral[500] },
  shareBtn: { marginLeft: 'auto' },

  // Acknowledgement
  ackCard: {
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.lg, marginTop: spacing.md,
    borderWidth: 2, borderColor: colors.primary[200],
  },
  ackLabel: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, color: colors.text.primary, marginBottom: spacing.md },
  ackBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.primary[500], paddingVertical: 14, borderRadius: 14,
  },
  ackBtnText: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
  ackDone: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ackDoneText: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, color: '#16A34A' },
});
