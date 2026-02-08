import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Card, Button } from '@/components/common';
import { colors, typography, spacing } from '@/theme';
import { useInvitations } from '@/hooks';
import { Invitation, InvitationStatus } from '@/types/invitation.types';

const FILTER_TABS = [
  {
    label: 'Toutes',
    value: null,
    color: colors.primary[500],
    bgColor: colors.primary[50],
    borderColor: colors.primary[200]
  },
  {
    label: 'Pending',
    value: InvitationStatus.PENDING,
    color: '#F59E0B', // Orange
    bgColor: '#FFFBEB',
    borderColor: '#FDE68A'
  },
  {
    label: 'Arrivées',
    value: InvitationStatus.ARRIVED,
    color: '#10B981', // Vert émeraude
    bgColor: '#ECFDF5',
    borderColor: '#A7F3D0'
  },
  {
    label: 'Parties',
    value: InvitationStatus.DEPARTED,
    color: '#3B82F6', // Bleu
    bgColor: '#EFF6FF',
    borderColor: '#BFDBFE'
  },
];

export const InvitationsListScreen = () => {
  const navigation = useNavigation();
  const [selectedFilter, setSelectedFilter] = useState<InvitationStatus | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const { invitations, isLoading } = useInvitations(
    selectedFilter ? { status: selectedFilter } : undefined
  );

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const getStatusColor = (status: InvitationStatus) => {
    switch (status) {
      case InvitationStatus.PENDING:
        // Orange/Amber - Pending, chaleureux
        return {
          bg: '#FEF3C7', // Fond jaune très clair
          cardBg: '#FFFBEB', // Fond card crème très léger
          text: '#92400E', // Texte brun foncé
          border: '#F59E0B', // Bordure orange vif
          icon: '⏳'
        };
      case InvitationStatus.ARRIVED:
        // Vert émeraude - Arrivé, actif, en cours
        return {
          bg: '#D1FAE5', // Fond badge vert menthe
          cardBg: '#ECFDF5', // Fond card vert très léger
          text: '#065F46', // Texte vert foncé
          border: '#10B981', // Bordure vert émeraude
          icon: '🚗'
        };
      case InvitationStatus.DEPARTED:
        // Bleu - Parti, complété avec succès
        return {
          bg: '#DBEAFE', // Fond badge bleu clair
          cardBg: '#EFF6FF', // Fond card bleu très léger
          text: '#1E40AF', // Texte bleu foncé
          border: '#3B82F6', // Bordure bleu vif
          icon: '✓'
        };
      case InvitationStatus.CANCELLED:
        // Gris - Annulé
        return {
          bg: '#F3F4F6', // Fond badge gris clair
          cardBg: '#F9FAFB', // Fond card gris très léger
          text: '#374151', // Texte gris très foncé
          border: '#6B7280', // Bordure gris moyen
          icon: '✕'
        };
      // Legacy support
      case InvitationStatus.ACTIVE:
        return {
          bg: '#D1FAE5',
          cardBg: '#ECFDF5',
          text: '#065F46',
          border: '#10B981',
          icon: '🚗'
        };
      case InvitationStatus.USED:
        return {
          bg: '#DBEAFE',
          cardBg: '#EFF6FF',
          text: '#1E40AF',
          border: '#3B82F6',
          icon: '✓'
        };
      case InvitationStatus.EXPIRED:
        return {
          bg: '#FEE2E2',
          cardBg: '#FEF2F2',
          text: '#991B1B',
          border: '#EF4444',
          icon: '⚠'
        };
      default:
        return {
          bg: colors.neutral[100],
          cardBg: colors.neutral[50],
          text: colors.neutral[600],
          border: colors.neutral[300],
          icon: '•'
        };
    }
  };

  const getStatusLabel = (status: InvitationStatus) => {
    switch (status) {
      case InvitationStatus.PENDING:
        return 'Pending';
      case InvitationStatus.ARRIVED:
        return 'Arrivée';
      case InvitationStatus.DEPARTED:
        return 'Partie';
      case InvitationStatus.CANCELLED:
        return 'Annulée';
      // Legacy
      case InvitationStatus.ACTIVE:
        return 'Active';
      case InvitationStatus.USED:
        return 'Utilisée';
      case InvitationStatus.EXPIRED:
        return 'Expirée';
      default:
        return status;
    }
  };

  const renderInvitationItem = ({ item }: { item: Invitation }) => {
    const statusColors = getStatusColor(item.status);
    const visitDate = new Date(item.visitDate);
    const isToday = visitDate.toDateString() === new Date().toDateString();
    const isFuture = visitDate > new Date();

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('InvitationDetails' as never, { id: item.id } as never)}
      >
        <Card style={[styles.invitationCard, {
          backgroundColor: statusColors.cardBg,
          borderColor: statusColors.border
        }]}>
          <View style={styles.invitationHeader}>
            <View style={styles.invitationInfo}>
              <Text style={styles.visitorName}>{item.visitorName}</Text>
              {item.vehiclePlateNumber && (
                <Text style={styles.plateNumber}>🚗 {item.vehiclePlateNumber}</Text>
              )}
            </View>
            <View style={[styles.statusBadge, {
              backgroundColor: statusColors.bg,
              borderColor: statusColors.border
            }]}>
              <Text style={[styles.statusText, { color: statusColors.text }]}>
                {statusColors.icon} {getStatusLabel(item.status)}
              </Text>
            </View>
          </View>

          <View style={styles.invitationDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>📅 Date:</Text>
              <Text style={styles.detailValue}>
                {isToday ? 'Aujourd\'hui' : isFuture ? visitDate.toLocaleDateString('fr-FR') : visitDate.toLocaleDateString('fr-FR')}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>🕐 Heure:</Text>
              <Text style={styles.detailValue}>
                {item.visitTimeStart} - {item.visitTimeEnd}
              </Text>
            </View>
            {item.parkingSpot && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>🅿️ Place:</Text>
                <Text style={styles.detailValue}>{item.parkingSpot.spotNumber}</Text>
              </View>
            )}
            {item.notes && (
              <View style={styles.notesContainer}>
                <Text style={styles.notes}>{item.notes}</Text>
              </View>
            )}
          </View>

          {item.status === InvitationStatus.PENDING && (
            <View style={styles.qrCodeHint}>
              <Text style={styles.qrCodeText}>Toucher pour voir le QR Code</Text>
            </View>
          )}
        </Card>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary[500]} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Blue Gradient Header with Version Badge */}
        <LinearGradient
        colors={[colors.primary[600], colors.primary[500], colors.primary[400]]}
        style={styles.gradientHeader}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.title}>Mes Invitations</Text>
            <Text style={styles.subtitle}>
              {invitations.length} invitation{invitations.length > 1 ? 's' : ''}
            </Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="people" size={36} color="rgba(255,255,255,0.3)" />
          </View>
        </View>
      </LinearGradient>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterTabs}
        >
          {FILTER_TABS.map((tab) => {
            const isActive = selectedFilter === tab.value;
            return (
              <TouchableOpacity
                key={tab.label}
                style={[
                  styles.filterTab,
                  {
                    backgroundColor: isActive ? tab.color : tab.bgColor,
                    borderColor: isActive ? tab.color : tab.borderColor,
                  },
                  isActive && styles.filterTabActive,
                ]}
                onPress={() => setSelectedFilter(tab.value)}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    {
                      color: isActive ? '#ffffff' : tab.color,
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={invitations}
        renderItem={renderInvitationItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>Aucune invitation</Text>
            <Text style={styles.emptyText}>
              Créez votre première invitation pour vos visiteurs
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />

      <View style={styles.footer}>
        <Button
          title="+ New Invitation"
          onPress={() => navigation.navigate('CreateInvitation' as never)}
          fullWidth
          size="lg"
        />
      </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primary[500],
  },
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradientHeader: {
    paddingTop: 50,
    paddingBottom: 24,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: colors.primary[900],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerIcon: {
    opacity: 0.3,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#ffffff',
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: spacing.xs,
    fontWeight: '500',
  },
  filterContainer: {
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  filterTabs: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    // backgroundColor et borderColor définis dynamiquement selon le filtre
  },
  filterTabActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '700',
    // color définie dynamiquement selon le filtre
  },
  listContent: {
    padding: spacing.lg,
  },
  invitationCard: {
    marginBottom: spacing.md,
    borderRadius: 20,
    borderWidth: 2,
    // borderColor défini dynamiquement selon le statut
    overflow: 'hidden',
  },
  invitationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  invitationInfo: {
    flex: 1,
  },
  visitorName: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  plateNumber: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
    fontFamily: 'monospace',
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  invitationDetails: {
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
    width: 80,
  },
  detailValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
    flex: 1,
  },
  notesContainer: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.neutral[50],
    borderRadius: 6,
  },
  notes: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[700],
    fontStyle: 'italic',
  },
  qrCodeHint: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.neutral[100],
    alignItems: 'center',
  },
  qrCodeText: {
    fontSize: typography.fontSize.xs,
    color: colors.primary[600],
    fontWeight: typography.fontWeight.medium,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing['4xl'],
  },
  emptyTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[600],
    textAlign: 'center',
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.neutral[200],
    backgroundColor: colors.background.primary,
  },
});
