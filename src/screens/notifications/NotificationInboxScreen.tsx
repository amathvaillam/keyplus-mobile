import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  SectionList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useNotificationInbox, useTranslation } from '@/hooks';
import { InboxNotification } from '@/types/notification.types';

const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  MAINTENANCE: 'construct-outline',
  VISITOR: 'people-outline',
  PARKING: 'car-outline',
  VEHICLE: 'car-sport-outline',
  BARRIER: 'shield-outline',
  SECURITY: 'lock-closed-outline',
  SYSTEM: 'settings-outline',
  MESSAGE: 'chatbubble-outline',
  REPORT: 'document-text-outline',
  USER: 'person-outline',
  GENERAL: 'notifications-outline',
};

const CATEGORY_COLORS: Record<string, string> = {
  MAINTENANCE: '#F59E0B',
  VISITOR: '#8B5CF6',
  PARKING: '#3B82F6',
  VEHICLE: '#06B6D4',
  BARRIER: '#EF4444',
  SECURITY: '#EF4444',
  SYSTEM: '#6B7280',
  MESSAGE: '#10B981',
  REPORT: '#F97316',
  USER: '#2563EB',
  GENERAL: '#6366F1',
};

const formatRelativeTime = (dateStr: string): string => {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffMs / 3600000);

  if (diffMin < 1) return 'maintenant';
  if (diffMin < 60) return `il y a ${diffMin}min`;
  if (diffH < 24) return `il y a ${diffH}h`;
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};

export const NotificationInboxScreen = () => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const {
    groupedNotifications,
    unreadCount,
    isLoading,
    refetch,
    markAsRead,
    markAllAsRead,
    isMarkingAllRead,
  } = useNotificationInbox();

  const handlePress = useCallback(async (notif: InboxNotification) => {
    if (notif.status === 'UNREAD') {
      try { await markAsRead(notif.id); } catch {}
    }

    // Navigation basée sur le metadata
    const metadata = notif.metadata;
    if (metadata?.ticketId) {
      navigation.navigate('Requests' as never, {
        screen: 'RequestDetails',
        params: { id: metadata.ticketId },
      } as never);
    }
  }, [markAsRead, navigation]);

  const renderItem = ({ item }: { item: InboxNotification }) => {
    const iconName = CATEGORY_ICONS[item.category] || 'notifications-outline';
    const iconColor = CATEGORY_COLORS[item.category] || '#6B7280';
    const isUnread = item.status === 'UNREAD';

    return (
      <TouchableOpacity
        style={[styles.notifItem, isUnread && styles.notifItemUnread]}
        onPress={() => handlePress(item)}
        activeOpacity={0.7}
      >
        {isUnread && <View style={styles.unreadDot} />}
        <View style={[styles.iconBox, { backgroundColor: `${iconColor}15` }]}>
          <Ionicons name={iconName} size={22} color={iconColor} />
        </View>
        <View style={styles.notifContent}>
          <Text style={[styles.notifTitle, isUnread && styles.notifTitleUnread]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.notifMessage} numberOfLines={2}>
            {item.message}
          </Text>
          <Text style={styles.notifTime}>{formatRelativeTime(item.createdAt)}</Text>
        </View>
        {item.priority === 'URGENT' || item.priority === 'HIGH' ? (
          <View style={styles.priorityBadge}>
            <Ionicons name="alert-circle" size={16} color="#EF4444" />
          </View>
        ) : null}
      </TouchableOpacity>
    );
  };

  const renderSectionHeader = ({ section }: { section: { title: string } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{section.title}</Text>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons name="notifications-off-outline" size={48} color={colors.neutral[300]} />
      </View>
      <Text style={styles.emptyTitle}>{t('notifications.empty')}</Text>
      <Text style={styles.emptyHint}>{t('notifications.emptyHint')}</Text>
    </View>
  );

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
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>{t('notifications.inbox')}</Text>
              {unreadCount > 0 && (
                <View style={styles.headerBadge}>
                  <Text style={styles.headerBadgeText}>{unreadCount}</Text>
                </View>
              )}
            </View>
            {unreadCount > 0 ? (
              <TouchableOpacity
                onPress={() => markAllAsRead()}
                style={styles.markAllButton}
                disabled={isMarkingAllRead}
              >
                {isMarkingAllRead ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.markAllText}>{t('notifications.markAllRead')}</Text>
                )}
              </TouchableOpacity>
            ) : (
              <View style={styles.placeholder} />
            )}
          </View>
        </LinearGradient>

        {/* List */}
        <SectionList
          sections={groupedNotifications}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          ListEmptyComponent={!isLoading ? renderEmpty : null}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={refetch} />
          }
          contentContainerStyle={groupedNotifications.length === 0 ? styles.emptyList : styles.listContent}
          stickySectionHeadersEnabled={false}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1B3A5C' },
  container: { flex: 1, backgroundColor: colors.gray[50] },

  // Header
  gradientHeader: {
    paddingTop: 16, paddingBottom: 20, paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: {
    fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold, color: '#FFFFFF',
  },
  headerBadge: {
    backgroundColor: '#EF4444', borderRadius: 12,
    minWidth: 24, height: 24, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 6,
  },
  headerBadgeText: {
    color: '#FFFFFF', fontSize: 12, fontWeight: typography.fontWeight.bold,
  },
  markAllButton: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  markAllText: {
    color: '#FFFFFF', fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.semibold,
  },
  placeholder: { width: 80 },

  // List
  listContent: { paddingBottom: spacing.xl },
  emptyList: { flexGrow: 1 },

  // Section
  sectionHeader: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xs },
  sectionHeaderText: {
    fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold,
    color: colors.neutral[400], textTransform: 'uppercase', letterSpacing: 0.5,
  },

  // Notification item
  notifItem: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: spacing.lg,
    backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.neutral[100],
    gap: 12,
  },
  notifItemUnread: { backgroundColor: '#F0F7FF' },
  unreadDot: {
    position: 'absolute', left: 8, top: '50%', marginTop: -4,
    width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary[500],
  },
  iconBox: {
    width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
  },
  notifContent: { flex: 1, gap: 2 },
  notifTitle: {
    fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  notifTitleUnread: { fontWeight: typography.fontWeight.bold },
  notifMessage: {
    fontSize: typography.fontSize.xs, color: colors.text.secondary, lineHeight: 18,
  },
  notifTime: {
    fontSize: 11, color: colors.neutral[400], marginTop: 2,
  },
  priorityBadge: { marginLeft: 4 },

  // Empty state
  emptyContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl,
  },
  emptyIcon: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: colors.neutral[100],
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary, marginBottom: spacing.xs,
  },
  emptyHint: {
    fontSize: typography.fontSize.sm, color: colors.text.secondary, textAlign: 'center',
  },
});
