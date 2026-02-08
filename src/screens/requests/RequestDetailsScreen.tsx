import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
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
import { useRequests, useTranslation } from '@/hooks';

type DetailsRoute = RouteProp<{ RequestDetails: { id: string } }, 'RequestDetails'>;

const CATEGORY_ICONS: Record<string, string> = {
  maintenance: 'build-outline',
  security: 'shield-outline',
  cleanliness: 'sparkles-outline',
  other: 'ellipsis-horizontal-outline',
};

export const RequestDetailsScreen = () => {
  const route = useRoute<DetailsRoute>();
  const navigation = useNavigation();
  const { t, currentLanguage } = useTranslation();
  const { getRequestById, addMessage, rateRequest } = useRequests();
  const [messageText, setMessageText] = useState('');

  const request = getRequestById(route.params.id);

  if (!request) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{t('common.notFound')}</Text>
        <TouchableOpacity style={styles.backBtnAlt} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnAltText}>{t('common.ok')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return { text: '#E8792B', bg: '#FEF3C7' };
      case 'in_progress': return { text: '#2563EB', bg: '#DBEAFE' };
      case 'resolved': return { text: '#16A34A', bg: '#DCFCE7' };
      default: return { text: colors.neutral[500], bg: colors.neutral[100] };
    }
  };

  const getPriorityLabel = (p: string) => t(`requests.${p}`);
  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#22C55E';
      default: return colors.neutral[400];
    }
  };

  const statusCfg = getStatusColor(request.status);
  const statusSteps = ['submitted', 'in_progress', 'resolved'];
  const currentStepIdx = statusSteps.indexOf(request.status);

  const formatDateTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const locale = currentLanguage === 'fr' ? 'fr-FR' : 'en-US';
    return d.toLocaleDateString(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  const handleSendMessage = () => {
    if (!messageText.trim()) return;
    addMessage(request.id, messageText.trim());
    setMessageText('');
  };

  const handleRate = (rating: number) => {
    rateRequest(request.id, rating);
    showAlert(t('common.success'), t('requests.thankYou'));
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
            <Text style={styles.headerTitle}>{request.ticketNumber} {request.title}</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Image */}
          {request.image && (
            <Image source={{ uri: request.image }} style={styles.requestImage} />
          )}

          {/* Info Card */}
          <View style={styles.card}>
            <View style={styles.infoGrid}>
              {/* Ticket */}
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>{t('requests.ticketNumber')}</Text>
                <Text style={styles.infoValue}>{request.ticketNumber}</Text>
              </View>
              {/* Status */}
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>{t('requests.status')}</Text>
                <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
                  <Text style={[styles.statusBadgeText, { color: statusCfg.text }]}>
                    {t(`requests.${request.status === 'in_progress' ? 'inProgress' : request.status}`).toUpperCase()}
                  </Text>
                </View>
              </View>
              {/* Category */}
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>{t('requests.category')}</Text>
                <View style={styles.categoryRow}>
                  <Ionicons name={CATEGORY_ICONS[request.category] as any} size={16} color={colors.primary[500]} />
                  <Text style={styles.infoValue}>{t(`requests.${request.category}`)}</Text>
                </View>
              </View>
              {/* Priority */}
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>{t('requests.priority')}</Text>
                <View style={styles.categoryRow}>
                  <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(request.priority) }]} />
                  <Text style={styles.infoValue}>{getPriorityLabel(request.priority)}</Text>
                </View>
              </View>
              {/* Assigned Team */}
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>{t('requests.assignedTeam')}</Text>
                <Text style={styles.infoValue}>{request.assignedTeam || t('requests.notAssigned')}</Text>
              </View>
              {/* SLA */}
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>{t('requests.sla')}</Text>
                <Text style={styles.infoValue}>{t('requests.slaResolution', { hours: request.slaHours })}</Text>
              </View>
            </View>
          </View>

          {/* Description */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('requests.description')}</Text>
            <Text style={styles.descriptionText}>{request.description}</Text>
          </View>

          {/* Status Timeline */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('requests.statusTimeline')}</Text>
            <View style={styles.timeline}>
              {statusSteps.map((step, idx) => {
                const isCompleted = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;
                const stepColor = isCompleted
                  ? idx === 0 ? '#E8792B' : idx === 1 ? '#2563EB' : '#16A34A'
                  : colors.neutral[300];
                const stepLabel = step === 'in_progress' ? t('requests.inProgress')
                  : step === 'submitted' ? t('requests.submitted')
                  : t('requests.resolved');
                return (
                  <View key={step} style={styles.timelineStep}>
                    <View style={styles.timelineStepLeft}>
                      <View style={[
                        styles.timelineDotLarge,
                        { backgroundColor: stepColor },
                        isCurrent && styles.timelineDotCurrent,
                      ]}>
                        {isCompleted && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                      </View>
                      {idx < statusSteps.length - 1 && (
                        <View style={[styles.timelineVertLine, isCompleted && { backgroundColor: stepColor }]} />
                      )}
                    </View>
                    <View style={styles.timelineStepContent}>
                      <Text style={[styles.timelineStepLabel, isCurrent && { fontWeight: typography.fontWeight.bold }]}>
                        {stepLabel}
                      </Text>
                      {idx === 0 && (
                        <Text style={styles.timelineStepDate}>{formatDateTime(request.createdAt)}</Text>
                      )}
                      {idx === 1 && request.status !== 'submitted' && (
                        <Text style={styles.timelineStepDate}>{formatDateTime(request.updatedAt)}</Text>
                      )}
                      {idx === 2 && request.resolvedAt && (
                        <Text style={styles.timelineStepDate}>{formatDateTime(request.resolvedAt)}</Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Messages */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('requests.messages')}</Text>
            {request.messages.map((msg) => (
              <View
                key={msg.id}
                style={[styles.messageRow, msg.isStaff ? styles.messageStaff : styles.messageUser]}
              >
                <View style={styles.messageBubble}>
                  <Text style={styles.messageSender}>{msg.sender}</Text>
                  <Text style={styles.messageText}>{msg.message}</Text>
                  <Text style={styles.messageDate}>{formatDateTime(msg.date)}</Text>
                </View>
              </View>
            ))}

            {/* Message Input */}
            <View style={styles.messageInputRow}>
              <TextInput
                style={styles.messageInput}
                value={messageText}
                onChangeText={setMessageText}
                placeholder={t('requests.typeMessage')}
                placeholderTextColor={colors.neutral[400]}
              />
              <TouchableOpacity
                style={[styles.sendBtn, !messageText.trim() && { opacity: 0.4 }]}
                onPress={handleSendMessage}
                disabled={!messageText.trim()}
              >
                <Ionicons name="send" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Rate (only for resolved) */}
          {request.status === 'resolved' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{t('requests.rateResolution')}</Text>
              <View style={styles.ratingRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity key={star} onPress={() => handleRate(star)}>
                    <Ionicons
                      name={star <= (request.rating || 0) ? 'star' : 'star-outline'}
                      size={32}
                      color={star <= (request.rating || 0) ? '#F59E0B' : colors.neutral[300]}
                    />
                  </TouchableOpacity>
                ))}
              </View>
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
  headerTitle: {
    fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: '#FFFFFF',
    flex: 1, textAlign: 'center',
  },
  placeholder: { width: 40 },

  scrollView: { flex: 1 },
  content: { padding: spacing.lg },

  requestImage: { width: '100%', height: 200, borderRadius: 16, marginBottom: spacing.md, resizeMode: 'cover' },

  // Card
  card: {
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.lg, marginBottom: spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  cardTitle: {
    fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, color: colors.text.primary,
    marginBottom: spacing.md,
  },

  // Info Grid
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  infoItem: { width: '46%' as any, marginBottom: 8 },
  infoLabel: { fontSize: typography.fontSize.xs, color: colors.neutral[400], marginBottom: 4 },
  infoValue: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, color: colors.text.primary },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  statusBadgeText: { fontSize: 10, fontWeight: typography.fontWeight.bold },
  priorityDot: { width: 10, height: 10, borderRadius: 5 },

  // Description
  descriptionText: { fontSize: typography.fontSize.sm, color: colors.text.secondary, lineHeight: 22 },

  // Timeline
  timeline: { paddingLeft: 4 },
  timelineStep: { flexDirection: 'row', minHeight: 60 },
  timelineStepLeft: { alignItems: 'center', width: 30 },
  timelineDotLarge: {
    width: 26, height: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center',
  },
  timelineDotCurrent: {
    borderWidth: 3, borderColor: 'rgba(37,99,235,0.3)',
  },
  timelineVertLine: {
    flex: 1, width: 2, backgroundColor: colors.neutral[200], marginVertical: 4,
  },
  timelineStepContent: { flex: 1, marginLeft: 12, paddingBottom: 16 },
  timelineStepLabel: { fontSize: typography.fontSize.sm, color: colors.text.primary },
  timelineStepDate: { fontSize: typography.fontSize.xs, color: colors.neutral[400], marginTop: 2 },

  // Messages
  messageRow: { marginBottom: 10 },
  messageStaff: { alignItems: 'flex-start' },
  messageUser: { alignItems: 'flex-end' },
  messageBubble: {
    maxWidth: '85%' as any, backgroundColor: colors.gray[50], borderRadius: 14, padding: spacing.md,
  },
  messageSender: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.bold, color: colors.primary[500], marginBottom: 4 },
  messageText: { fontSize: typography.fontSize.sm, color: colors.text.primary, lineHeight: 20 },
  messageDate: { fontSize: 10, color: colors.neutral[400], marginTop: 6, textAlign: 'right' },

  messageInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.md },
  messageInput: {
    flex: 1, backgroundColor: colors.gray[50], borderWidth: 1, borderColor: colors.border.light,
    borderRadius: 12, padding: spacing.md, fontSize: typography.fontSize.sm, color: colors.text.primary,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary[500],
    justifyContent: 'center', alignItems: 'center',
  },

  // Rating
  ratingRow: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
});
