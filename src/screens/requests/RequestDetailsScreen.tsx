import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useRequests, useTranslation } from '@/hooks';
import { useRequestMessages } from '@/hooks/useRequests';
import { RequestType } from '@/types/request.types';

type DetailsRoute = RouteProp<{ RequestDetails: { id: string } }, 'RequestDetails'>;

const TYPE_ICONS: Record<RequestType, keyof typeof Ionicons.glyphMap> = {
  LIGHTING: 'bulb-outline',
  VENTILATION: 'leaf-outline',
  BARRIER: 'shield-outline',
  ELEVATOR: 'arrow-up-outline',
  PLUMBING: 'water-outline',
  OTHER: 'ellipsis-horizontal-outline',
};

export const RequestDetailsScreen = () => {
  const route = useRoute<DetailsRoute>();
  const navigation = useNavigation();
  const { t, currentLanguage } = useTranslation();
  const { getRequestById } = useRequests();
  const { messages, isLoadingMessages, addMessage, isAddingMessage } = useRequestMessages(route.params.id);
  const [messageText, setMessageText] = useState('');
  const [rating, setRating] = useState(0);
  const chatScrollRef = useRef<ScrollView>(null);
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => chatScrollRef.current?.scrollToEnd({ animated: true }), 300);
    }
  }, [messages.length]);

  const request = getRequestById(route.params.id);

  if (!request) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="document-text-outline" size={48} color={colors.neutral[300]} />
        <Text style={styles.errorText}>{t('common.notFound')}</Text>
        <TouchableOpacity style={styles.backBtnAlt} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnAltText}>{t('common.ok')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return { text: '#E8792B', bg: '#FEF3C7', icon: 'alert-circle-outline' as const };
      case 'IN_PROGRESS': return { text: '#2563EB', bg: '#DBEAFE', icon: 'time-outline' as const };
      case 'WAITING_PARTS': return { text: '#9333EA', bg: '#F3E8FF', icon: 'hourglass-outline' as const };
      case 'RESOLVED': return { text: '#16A34A', bg: '#DCFCE7', icon: 'checkmark-circle-outline' as const };
      case 'CLOSED': return { text: '#6B7280', bg: '#F3F4F6', icon: 'lock-closed-outline' as const };
      default: return { text: colors.neutral[500], bg: colors.neutral[100], icon: 'help-outline' as const };
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'OPEN': return t('requests.submitted');
      case 'IN_PROGRESS': return t('requests.inProgress');
      case 'WAITING_PARTS': return t('requests.waitingParts');
      case 'RESOLVED': return t('requests.resolved');
      case 'CLOSED': return t('requests.closed');
      default: return status;
    }
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'URGENT': return '#DC2626';
      case 'HIGH': return '#EF4444';
      case 'MEDIUM': return '#F59E0B';
      case 'LOW': return '#22C55E';
      default: return colors.neutral[400];
    }
  };

  const statusCfg = getStatusColor(request.status);

  const locale = currentLanguage === 'fr' ? 'fr-FR' : 'en-US';

  const formatDateTime = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  const formatMessageTime = (dateStr: string) =>
    new Date(dateStr).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

  const formatSla = (slaDeadline?: string) => {
    if (!slaDeadline) return t('requests.noSla');
    const hoursLeft = Math.max(0, Math.round((new Date(slaDeadline).getTime() - Date.now()) / 3600000));
    return `${hoursLeft}h`;
  };

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;
    try {
      await addMessage(messageText.trim());
      setMessageText('');
    } catch (err: any) {
      showAlert(t('common.error'), err?.message || t('common.unknownError'));
    }
  };

  const handleRate = (value: number) => {
    setRating(value);
    showAlert(t('common.success'), t('requests.thankYou'));
  };

  const statusSteps = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];
  const currentStepIdx = request.status === 'RESOLVED' || request.status === 'CLOSED' ? 2
    : request.status === 'IN_PROGRESS' || request.status === 'WAITING_PARTS' ? 1 : 0;

  // ── Panneau Infos (gauche sur desktop, haut sur mobile) ──
  const InfoPanel = () => (
    <ScrollView
      style={isDesktop ? styles.infoPanelDesktop : undefined}
      contentContainerStyle={isDesktop ? styles.infoPanelContent : undefined}
      showsVerticalScrollIndicator={false}
    >
      {/* Quick Stats en ligne */}
      <View style={styles.quickStats}>
        <View style={styles.qsItem}>
          <View style={[styles.qsIconWrap, { backgroundColor: '#EFF6FF' }]}>
            <Ionicons name={TYPE_ICONS[request.type]} size={18} color={colors.primary[500]} />
          </View>
          <View>
            <Text style={styles.qsLabel}>{t('requests.type')}</Text>
            <Text style={styles.qsValue}>{t(`requests.type_${request.type}`)}</Text>
          </View>
        </View>
        <View style={styles.qsItem}>
          <View style={[styles.qsIconWrap, { backgroundColor: getPriorityColor(request.priority) + '18' }]}>
            <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(request.priority) }]} />
          </View>
          <View>
            <Text style={styles.qsLabel}>{t('requests.priority')}</Text>
            <Text style={styles.qsValue}>{t(`requests.priority_${request.priority}`)}</Text>
          </View>
        </View>
        <View style={styles.qsItem}>
          <View style={[styles.qsIconWrap, { backgroundColor: '#F0FDF4' }]}>
            <Ionicons name="time-outline" size={18} color="#16A34A" />
          </View>
          <View>
            <Text style={styles.qsLabel}>{t('requests.sla')}</Text>
            <Text style={styles.qsValue}>{formatSla(request.slaDeadline)}</Text>
          </View>
        </View>
      </View>

      {/* Description + meta */}
      <View style={styles.card}>
        <Text style={styles.descriptionText}>{request.description}</Text>
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Ionicons name="person-outline" size={15} color={colors.neutral[400]} />
            <Text style={styles.metaLabel}>{t('requests.assignedTeam')}</Text>
            <Text style={styles.metaValue}>{request.technician?.name || t('requests.notAssigned')}</Text>
          </View>
          {request.zone && (
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={15} color={colors.neutral[400]} />
              <Text style={styles.metaLabel}>{t('requests.zone')}</Text>
              <Text style={styles.metaValue}>{request.zone}</Text>
            </View>
          )}
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={15} color={colors.neutral[400]} />
            <Text style={styles.metaLabel}>{currentLanguage === 'fr' ? 'Créé le' : 'Created'}</Text>
            <Text style={styles.metaValue}>{formatDateTime(request.createdAt)}</Text>
          </View>
        </View>
      </View>

      {/* Resolution */}
      {request.resolution && (
        <View style={[styles.card, styles.resolutionCard]}>
          <View style={styles.resolutionHeader}>
            <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
            <Text style={styles.resolutionTitle}>{t('requests.resolution')}</Text>
          </View>
          <Text style={styles.descriptionText}>{request.resolution}</Text>
        </View>
      )}

      {/* Timeline compact */}
      <View style={styles.card}>
        <View style={styles.timelineRow}>
          {statusSteps.map((step, idx) => {
            const isCompleted = idx <= currentStepIdx;
            const isCurrent = idx === currentStepIdx;
            const stepColor = isCompleted
              ? idx === 0 ? '#E8792B' : idx === 1 ? '#2563EB' : '#16A34A'
              : colors.neutral[300];
            return (
              <React.Fragment key={step}>
                <View style={styles.timelineNode}>
                  <View style={[
                    styles.timelineDot,
                    { backgroundColor: stepColor },
                    isCurrent && { borderWidth: 3, borderColor: stepColor + '40' },
                  ]}>
                    {isCompleted && <Ionicons name="checkmark" size={11} color="#FFF" />}
                  </View>
                  <Text style={[
                    styles.timelineLabel,
                    isCompleted && { color: stepColor, fontWeight: typography.fontWeight.semibold },
                  ]}>
                    {getStatusLabel(step)}
                  </Text>
                  {idx === 0 && <Text style={styles.timelineDate}>{formatDateTime(request.createdAt)}</Text>}
                  {idx === 2 && request.resolvedAt && <Text style={styles.timelineDate}>{formatDateTime(request.resolvedAt)}</Text>}
                </View>
                {idx < statusSteps.length - 1 && (
                  <View style={[styles.timelineConnector, isCompleted && { backgroundColor: stepColor }]} />
                )}
              </React.Fragment>
            );
          })}
        </View>
      </View>

      {/* Rating */}
      {(request.status === 'RESOLVED' || request.status === 'CLOSED') && (
        <View style={styles.card}>
          <Text style={[styles.cardSectionTitle, { marginBottom: 8 }]}>{t('requests.rateResolution')}</Text>
          <View style={styles.ratingRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => handleRate(star)}>
                <Ionicons
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={32}
                  color={star <= rating ? '#F59E0B' : colors.neutral[300]}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );

  // ── Panneau Chat (droite sur desktop, bas sur mobile) ──
  const ChatPanel = () => (
    <View style={isDesktop ? styles.chatPanelDesktop : styles.chatPanelMobile}>
      {/* Chat header */}
      <View style={styles.chatHeader}>
        <Ionicons name="chatbubbles" size={18} color={colors.primary[500]} />
        <Text style={styles.chatHeaderTitle}>{t('requests.messages')}</Text>
        {messages.length > 0 && (
          <View style={styles.msgBadge}>
            <Text style={styles.msgBadgeText}>{messages.length}</Text>
          </View>
        )}
      </View>

      {/* Chat messages */}
      <ScrollView
        ref={chatScrollRef}
        style={styles.chatScroll}
        contentContainerStyle={styles.chatScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoadingMessages ? (
          <View style={styles.chatLoading}>
            <ActivityIndicator size="small" color={colors.primary[500]} />
          </View>
        ) : messages.length > 0 ? (
          messages.map((msg, index) => {
            const isStaff = msg.isStaff;
            const showDate = index === 0 ||
              new Date(msg.createdAt).toDateString() !== new Date(messages[index - 1].createdAt).toDateString();

            return (
              <React.Fragment key={msg.id}>
                {showDate && (
                  <View style={styles.dateSep}>
                    <View style={styles.dateLine} />
                    <Text style={styles.dateText}>
                      {new Date(msg.createdAt).toLocaleDateString(locale, { day: 'numeric', month: 'long' })}
                    </Text>
                    <View style={styles.dateLine} />
                  </View>
                )}
                <View style={[styles.msgRow, isStaff ? styles.msgRowLeft : styles.msgRowRight]}>
                  {isStaff && (
                    <View style={styles.msgAvatar}>
                      <Ionicons name="construct" size={13} color={colors.primary[500]} />
                    </View>
                  )}
                  <View style={[styles.msgBubble, isStaff ? styles.bubbleStaff : styles.bubbleUser]}>
                    <Text style={[styles.msgSender, isStaff ? { color: colors.primary[600] } : { color: 'rgba(255,255,255,0.75)' }]}>
                      {msg.author.name}
                    </Text>
                    <Text style={[styles.msgText, isStaff ? { color: colors.text.primary } : { color: '#FFF' }]}>
                      {msg.content}
                    </Text>
                    <Text style={[styles.msgTime, isStaff ? { color: colors.neutral[400] } : { color: 'rgba(255,255,255,0.6)' }]}>
                      {formatMessageTime(msg.createdAt)}
                    </Text>
                  </View>
                </View>
              </React.Fragment>
            );
          })
        ) : (
          <View style={styles.chatEmpty}>
            <Ionicons name="chatbubbles-outline" size={40} color={colors.neutral[200]} />
            <Text style={styles.chatEmptyText}>{t('requests.noMessages')}</Text>
          </View>
        )}
      </ScrollView>

      {/* Input */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.msgInput}
          value={messageText}
          onChangeText={setMessageText}
          placeholder={t('requests.typeMessage')}
          placeholderTextColor={colors.neutral[400]}
          multiline
          maxLength={2000}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!messageText.trim() || isAddingMessage) && { opacity: 0.35 }]}
          onPress={handleSendMessage}
          disabled={!messageText.trim() || isAddingMessage}
        >
          {isAddingMessage ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Ionicons name="send" size={18} color="#FFF" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.root}>
        {/* Header */}
        <LinearGradient
          colors={['#1B3A5C', '#234B73', '#2C5C8A']}
          style={styles.gradientHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle} numberOfLines={1}>{request.title}</Text>
              <View style={[styles.statusChip, { backgroundColor: statusCfg.bg }]}>
                <Ionicons name={statusCfg.icon} size={12} color={statusCfg.text} />
                <Text style={[styles.statusChipText, { color: statusCfg.text }]}>
                  {getStatusLabel(request.status)}
                </Text>
              </View>
            </View>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>

        {/* Body : 2 colonnes desktop, empilé mobile */}
        {isDesktop ? (
          <View style={styles.desktopBody}>
            <InfoPanel />
            <ChatPanel />
          </View>
        ) : (
          <ScrollView
            ref={chatScrollRef}
            style={styles.mobileScroll}
            contentContainerStyle={styles.mobileScrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <InfoPanel />
            <ChatPanel />
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1B3A5C' },
  root: { flex: 1, backgroundColor: colors.gray[50] },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50], gap: 12 },
  errorText: { fontSize: typography.fontSize.lg, color: colors.text.secondary },
  backBtnAlt: { backgroundColor: colors.primary[500], paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12 },
  backBtnAltText: { color: '#FFF', fontWeight: typography.fontWeight.semibold },

  // ── Header ──
  gradientHeader: { paddingTop: 14, paddingBottom: 16, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerCenter: { flex: 1, gap: 3 },
  headerTitle: { fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: '#FFF' },
  statusChip: {
    alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8,
  },
  statusChipText: { fontSize: 11, fontWeight: typography.fontWeight.bold },

  // ── Desktop layout ──
  desktopBody: { flex: 1, flexDirection: 'row' },
  infoPanelDesktop: { flex: 1, borderRightWidth: 1, borderRightColor: colors.neutral[100] },
  infoPanelContent: { padding: 20, gap: 14 },

  // ── Mobile layout ──
  mobileScroll: { flex: 1 },
  mobileScrollContent: { padding: 16, gap: 12 },

  // ── Quick Stats ──
  quickStats: {
    flexDirection: 'row', backgroundColor: colors.white, borderRadius: 14, padding: 14,
    gap: 10, flexWrap: 'wrap',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  qsItem: { flex: 1, minWidth: 100, flexDirection: 'row', alignItems: 'center', gap: 10 },
  qsIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  qsLabel: { fontSize: 11, color: colors.neutral[400] },
  qsValue: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: colors.text.primary },
  priorityDot: { width: 12, height: 12, borderRadius: 6 },

  // ── Card ──
  card: {
    backgroundColor: colors.white, borderRadius: 14, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  cardSectionTitle: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: colors.text.primary },
  descriptionText: { fontSize: typography.fontSize.sm, color: colors.text.secondary, lineHeight: 22 },

  // Meta grid
  metaGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 14,
    paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.neutral[100],
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaLabel: { fontSize: 12, color: colors.neutral[400] },
  metaValue: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, color: colors.text.primary },

  // Resolution
  resolutionCard: { borderLeftWidth: 3, borderLeftColor: '#16A34A' },
  resolutionHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  resolutionTitle: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: '#16A34A' },

  // ── Timeline horizontal ──
  timelineRow: { flexDirection: 'row', alignItems: 'flex-start' },
  timelineNode: { flex: 1, alignItems: 'center', gap: 5 },
  timelineDot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  timelineLabel: { fontSize: 11, color: colors.neutral[400], textAlign: 'center' },
  timelineDate: { fontSize: 10, color: colors.neutral[400], textAlign: 'center' },
  timelineConnector: { height: 2, flex: 0.6, backgroundColor: colors.neutral[200], marginTop: 11, borderRadius: 1 },

  // Rating
  ratingRow: { flexDirection: 'row', justifyContent: 'center', gap: 12 },

  // ── Chat Panel ──
  chatPanelDesktop: {
    width: 400, maxWidth: '45%' as any,
    backgroundColor: colors.white, flexDirection: 'column',
  },
  chatPanelMobile: {
    backgroundColor: colors.white, borderRadius: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
    overflow: 'hidden',
  },

  chatHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: colors.neutral[100],
  },
  chatHeaderTitle: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, color: colors.text.primary, flex: 1 },
  msgBadge: {
    backgroundColor: colors.primary[500], borderRadius: 10,
    minWidth: 22, height: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6,
  },
  msgBadgeText: { color: '#FFF', fontSize: 11, fontWeight: typography.fontWeight.bold },

  chatScroll: { flex: 1, maxHeight: Platform.OS === 'web' ? 'calc(100vh - 320px)' as any : undefined },
  chatScrollContent: { padding: 16, paddingBottom: 8 },

  chatLoading: { alignItems: 'center', paddingVertical: 30 },

  dateSep: { flexDirection: 'row', alignItems: 'center', marginVertical: 12, gap: 8 },
  dateLine: { flex: 1, height: 1, backgroundColor: colors.neutral[200] },
  dateText: { fontSize: 11, color: colors.neutral[400] },

  msgRow: { marginBottom: 10, flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  msgRowLeft: { justifyContent: 'flex-start' },
  msgRowRight: { justifyContent: 'flex-end' },

  msgAvatar: {
    width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primary[50],
    alignItems: 'center', justifyContent: 'center', marginBottom: 2,
  },

  msgBubble: { maxWidth: '80%' as any, borderRadius: 16, paddingHorizontal: 13, paddingVertical: 9 },
  bubbleStaff: { backgroundColor: colors.gray[100], borderBottomLeftRadius: 4 },
  bubbleUser: { backgroundColor: colors.primary[500], borderBottomRightRadius: 4 },

  msgSender: { fontSize: 11, fontWeight: typography.fontWeight.bold, marginBottom: 2 },
  msgText: { fontSize: typography.fontSize.sm, lineHeight: 20 },
  msgTime: { fontSize: 10, marginTop: 3 },

  chatEmpty: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  chatEmptyText: { fontSize: typography.fontSize.sm, color: colors.neutral[400] },

  // ── Input bar ──
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8,
    paddingHorizontal: 12, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: colors.neutral[100],
    backgroundColor: colors.white,
  },
  msgInput: {
    flex: 1, backgroundColor: colors.gray[50], borderWidth: 1, borderColor: colors.border.light,
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9,
    fontSize: typography.fontSize.sm, color: colors.text.primary, maxHeight: 90,
  },
  sendBtn: {
    width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primary[500],
    justifyContent: 'center', alignItems: 'center',
  },
});
