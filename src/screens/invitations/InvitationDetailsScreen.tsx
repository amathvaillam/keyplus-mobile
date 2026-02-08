import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  ActivityIndicator,
  Platform,
  SafeAreaView,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from '@/utils/clipboard';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useInvitation, useInvitations, useTranslation } from '@/hooks';
import { InvitationsStackParamList } from '@/navigation/MainNavigator';

type InvitationDetailsRouteProp = RouteProp<InvitationsStackParamList, 'InvitationDetails'>;

export const InvitationDetailsScreen = () => {
  const route = useRoute<InvitationDetailsRouteProp>();
  const navigation = useNavigation();
  const { id } = route.params;

  const { invitation, isLoading } = useInvitation(id);
  const { extendInvitation, cancelInvitation, isExtending, isCancelling } = useInvitations();
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary[500]} />
        <Text style={styles.loadingText}>{t('common.loading')}</Text>
      </View>
    );
  }

  if (!invitation) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.neutral[400]} />
        <Text style={styles.errorTitle}>{t('common.notFound')}</Text>
        <TouchableOpacity style={styles.backBtnAlt} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnAltText}>{t('common.ok')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'PENDING':
        return { label: t('invitations.pending'), color: colors.warning[600], bg: colors.warning[50], icon: 'time-outline' as const };
      case 'ACTIVE':
        return { label: t('invitations.active'), color: colors.success[600], bg: colors.success[50], icon: 'checkmark-circle-outline' as const };
      case 'ARRIVED':
        return { label: t('dashboard.arrived'), color: colors.success[700], bg: colors.success[50], icon: 'log-in-outline' as const };
      case 'DEPARTED':
        return { label: t('dashboard.inside'), color: colors.primary[600], bg: colors.primary[50], icon: 'log-out-outline' as const };
      case 'USED':
        return { label: 'Used', color: colors.neutral[600], bg: colors.neutral[100], icon: 'checkmark-done-outline' as const };
      case 'EXPIRED':
        return { label: t('invitations.expired'), color: colors.error[600], bg: colors.error[50], icon: 'close-circle-outline' as const };
      case 'CANCELLED':
        return { label: t('invitations.cancelSuccess'), color: colors.neutral[500], bg: colors.neutral[100], icon: 'ban-outline' as const };
      default:
        return { label: status, color: colors.neutral[600], bg: colors.neutral[100], icon: 'ellipse-outline' as const };
    }
  };

  const getVisitorTypeLabel = (type?: string) => {
    switch (type) {
      case 'GUEST': return t('invitations.guest');
      case 'FAMILY': return t('invitations.family');
      case 'SERVICE': return t('invitations.service');
      default: return undefined;
    }
  };

  const statusConfig = getStatusConfig(invitation.status);
  const canModify = invitation.status === 'PENDING' || invitation.status === 'ACTIVE';
  const visitDate = new Date(invitation.visitDate);
  const isToday = visitDate.toDateString() === new Date().toDateString();

  const handleCopyCode = () => {
    Clipboard.setString(invitation.accessCode);
    showAlert(t('common.success'), t('invitations.codeCopied'));
  };

  const webShare = async (text: string, title?: string) => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({ title: title || 'Residence Plus', text });
    } else {
      await Clipboard.setString(text);
      showAlert(t('common.success'), t('invitations.messageCopied'));
    }
  };

  const buildShareMessage = () => {
    const plateInfo = invitation.vehiclePlateNumber ? `\nPlaque: ${invitation.vehiclePlateNumber}` : '';
    return `Hello ${invitation.visitorName},\n\nVotre code d'accès pour la visite du ${new Date(invitation.visitDate).toLocaleDateString('fr-FR')} est: ${invitation.accessCode}${plateInfo}\nHeure: ${invitation.visitTimeStart} - ${invitation.visitTimeEnd}\n\nMerci!`;
  };

  const handleShareSMS = async () => {
    try {
      const message = buildShareMessage();
      if (Platform.OS === 'web') {
        await webShare(message, "Code d'accès visiteur");
      } else {
        await Share.share({ message });
      }
    } catch {
      showAlert(t('common.error'), t('invitations.shareSmsError'));
    }
  };

  const handleShareEmail = async () => {
    try {
      const message = buildShareMessage();
      if (Platform.OS === 'web') {
        await webShare(message, "Code d'accès visiteur");
      } else {
        await Share.share({ message });
      }
    } catch {
      showAlert(t('common.error'), t('invitations.shareEmailError'));
    }
  };

  const handleShareWhatsApp = async () => {
    try {
      const message = buildShareMessage();
      if (Platform.OS === 'web') {
        await webShare(message, "Code d'accès visiteur");
      } else {
        await Share.share({ message });
      }
    } catch {
      showAlert(t('common.error'), t('invitations.shareWhatsappError'));
    }
  };

  const handleExtend = () => {
    showAlert(
      t('invitations.extendTitle'),
      t('invitations.extendMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: async () => {
            try {
              await extendInvitation(id, 2);
              showAlert(t('common.success'), t('invitations.extendSuccess'));
            } catch (error: any) {
              showAlert(t('common.error'), error.message || t('invitations.extendError'));
            }
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    showAlert(
      t('invitations.cancelTitle'),
      t('invitations.cancelMessage'),
      [
        { text: t('common.no'), style: 'cancel' },
        {
          text: t('common.confirm'),
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelInvitation(id);
              showAlert(t('common.success'), t('invitations.cancelSuccess'), [
                { text: t('common.ok'), onPress: () => navigation.goBack() },
              ]);
            } catch (error: any) {
              showAlert(t('common.error'), error.message || t('invitations.cancelError'));
            }
          },
        },
      ]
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
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{t('invitations.details')}</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Status Badge */}
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
            <Ionicons name={statusConfig.icon} size={20} color={statusConfig.color} />
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>

          {/* Access Code Card */}
          <View style={styles.codeCard}>
            <Text style={styles.codeLabel}>{t('common.info').toUpperCase()}</Text>
            <Text style={styles.codeTitle}>Code d'accès</Text>
            <TouchableOpacity style={styles.codeBox} onPress={handleCopyCode} activeOpacity={0.7}>
              <Text style={styles.codeValue}>{invitation.accessCode}</Text>
              <View style={styles.copyHint}>
                <Ionicons name="copy-outline" size={16} color={colors.primary[500]} />
                <Text style={styles.copyHintText}>Copier</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Visitor Info Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="person-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.cardTitle}>{t('invitations.visitorDetails')}</Text>
            </View>

            <InfoRow icon="person" label={t('invitations.visitorName').replace(' *', '')} value={invitation.visitorName} />
            {invitation.phone && (
              <InfoRow icon="call" label={t('invitations.phone').replace(' *', '')} value={invitation.phone} />
            )}
            {invitation.email && (
              <InfoRow icon="mail" label={t('invitations.email').replace(' (optionnel)', '')} value={invitation.email} />
            )}
            {getVisitorTypeLabel(invitation.visitorType) && (
              <InfoRow icon="pricetag" label={t('invitations.visitorType')} value={getVisitorTypeLabel(invitation.visitorType)!} />
            )}
            {invitation.vehiclePlateNumber && (
              <InfoRow icon="car" label={t('invitations.licensePlate').replace(' (optionnel)', '')} value={invitation.vehiclePlateNumber} isPlate />
            )}
            {invitation.parkingRequired !== undefined && (
              <InfoRow icon="navigate" label={t('invitations.parkingRequired')} value={invitation.parkingRequired ? t('invitations.parkingYes') : t('invitations.parkingNo')} />
            )}
          </View>

          {/* Visit Info Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="calendar-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.cardTitle}>{t('invitations.visitInfo')}</Text>
            </View>

            <InfoRow
              icon="calendar"
              label="Date"
              value={isToday ? "Aujourd'hui" : visitDate.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
            />
            <InfoRow icon="time" label={t('invitations.startTime').replace(' *', '')} value={invitation.visitTimeStart} />
            <InfoRow icon="time" label={t('invitations.endTime').replace(' *', '')} value={invitation.visitTimeEnd} />
            {invitation.expectedDuration && (
              <InfoRow icon="hourglass" label={t('invitations.allowedDuration').replace(' *', '')} value={`${invitation.expectedDuration}h`} />
            )}
            {invitation.actualArrival && (
              <InfoRow icon="log-in" label={t('invitations.actualArrival')} value={new Date(invitation.actualArrival).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} />
            )}
            {invitation.actualDeparture && (
              <InfoRow icon="log-out" label={t('invitations.actualDeparture')} value={new Date(invitation.actualDeparture).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} />
            )}
            {invitation.parkingSpot && (
              <InfoRow icon="location" label="Place parking" value={invitation.parkingSpot.spotNumber} />
            )}
          </View>

          {/* Notes */}
          {invitation.notes && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="document-text-outline" size={20} color={colors.primary[500]} />
                <Text style={styles.cardTitle}>{t('invitations.notes').replace(' (optionnel)', '')}</Text>
              </View>
              <Text style={styles.notesText}>{invitation.notes}</Text>
            </View>
          )}

          {/* Share Actions */}
          {canModify && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="share-social-outline" size={20} color={colors.primary[500]} />
                <Text style={styles.cardTitle}>Partager l'invitation</Text>
              </View>
              <View style={styles.shareRow}>
                <TouchableOpacity style={styles.shareButton} onPress={handleShareSMS}>
                  <View style={[styles.shareIconCircle, { backgroundColor: '#E8F5E9' }]}>
                    <Ionicons name="chatbubble-outline" size={22} color="#4CAF50" />
                  </View>
                  <Text style={styles.shareLabel}>SMS</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.shareButton} onPress={handleShareEmail}>
                  <View style={[styles.shareIconCircle, { backgroundColor: '#E3F2FD' }]}>
                    <Ionicons name="mail-outline" size={22} color="#2196F3" />
                  </View>
                  <Text style={styles.shareLabel}>Email</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.shareButton} onPress={handleShareWhatsApp}>
                  <View style={[styles.shareIconCircle, { backgroundColor: '#E8F5E9' }]}>
                    <Ionicons name="logo-whatsapp" size={22} color="#25D366" />
                  </View>
                  <Text style={styles.shareLabel}>WhatsApp</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Actions */}
          {canModify && (
            <View style={styles.actionsSection}>
              <TouchableOpacity
                style={[styles.actionButton, styles.extendButton, isExtending && styles.actionDisabled]}
                onPress={handleExtend}
                disabled={isExtending}
              >
                <Ionicons name="time-outline" size={20} color={colors.primary[600]} />
                <Text style={styles.extendText}>
                  {isExtending ? t('common.loading') : 'Prolonger de 2h'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.cancelActionButton, isCancelling && styles.actionDisabled]}
                onPress={handleCancel}
                disabled={isCancelling}
              >
                <Ionicons name="close-circle-outline" size={20} color={colors.error[600]} />
                <Text style={styles.cancelText}>
                  {isCancelling ? t('common.loading') : t('invitations.cancelTitle')}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={{ height: spacing.xl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

// Reusable info row component
const InfoRow = ({ icon, label, value, isPlate }: { icon: string; label: string; value: string; isPlate?: boolean }) => (
  <View style={infoStyles.row}>
    <View style={infoStyles.labelRow}>
      <Ionicons name={`${icon}-outline` as any} size={16} color={colors.neutral[400]} />
      <Text style={infoStyles.label}>{label}</Text>
    </View>
    {isPlate ? (
      <View style={infoStyles.plateBadge}>
        <Text style={infoStyles.plateText}>{value}</Text>
      </View>
    ) : (
      <Text style={infoStyles.value}>{value}</Text>
    )}
  </View>
);

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[100],
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  value: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  plateBadge: {
    backgroundColor: colors.primary[50],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.primary[200],
  },
  plateText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary[600],
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    letterSpacing: 1,
  },
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1B3A5C',
  },
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.gray[50],
    gap: spacing.md,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  errorTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
  },
  backBtnAlt: {
    marginTop: spacing.md,
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: 12,
  },
  backBtnAltText: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeight.semibold,
  },
  gradientHeader: {
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },

  // Status badge
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: spacing.lg,
  },
  statusText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
  },

  // Access code card
  codeCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  codeLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.neutral[400],
    letterSpacing: 1,
    marginBottom: 4,
  },
  codeTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  codeBox: {
    width: '100%',
    backgroundColor: colors.primary[50],
    borderWidth: 2,
    borderColor: colors.primary[200],
    borderRadius: 12,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    borderStyle: 'dashed',
  },
  codeValue: {
    fontSize: 32,
    fontWeight: '900' as any,
    color: colors.primary[700],
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    letterSpacing: 4,
  },
  copyHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: spacing.sm,
  },
  copyHintText: {
    fontSize: typography.fontSize.xs,
    color: colors.primary[500],
    fontWeight: typography.fontWeight.medium,
  },

  // Cards
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[100],
  },
  cardTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  notesText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 20,
    fontStyle: 'italic',
  },

  // Share row
  shareRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: spacing.sm,
  },
  shareButton: {
    alignItems: 'center',
    gap: 8,
  },
  shareIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
  },

  // Actions
  actionsSection: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
  },
  extendButton: {
    backgroundColor: colors.primary[50],
    borderColor: colors.primary[200],
  },
  cancelActionButton: {
    backgroundColor: colors.error[50],
    borderColor: colors.error[200],
  },
  actionDisabled: {
    opacity: 0.5,
  },
  extendText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary[600],
  },
  cancelText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.error[600],
  },
});
