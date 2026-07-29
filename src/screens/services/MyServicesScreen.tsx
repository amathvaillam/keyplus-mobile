import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useServices, useTranslation } from '@/hooks';
import { ServiceStatus } from '@/types/service.types';

// ─── Main Component ─────────────────────────────────────────────────────────

export const MyServicesScreen = () => {
  const navigation = useNavigation();
  const { t, currentLanguage } = useTranslation();
  const { activeBookings, pastBookings } = useServices();

  const [activeTab, setActiveTab] = useState<'active' | 'past'>('active');

  const getStatusConfig = (status: ServiceStatus) => {
    switch (status) {
      case 'active':
        return {
          label: t('services.statusActive'),
          color: '#2563EB',
          bg: '#DBEAFE',
        };
      case 'confirmed':
        return {
          label: t('services.statusConfirmed'),
          color: '#0D9488',
          bg: '#CCFBF1',
        };
      case 'completed':
        return {
          label: t('services.statusCompleted'),
          color: '#16A34A',
          bg: '#DCFCE7',
        };
      case 'cancelled':
        return {
          label: t('services.statusCancelled'),
          color: colors.neutral[500],
          bg: colors.neutral[100],
        };
      case 'pending':
        return {
          label: t('services.statusPending'),
          color: '#E8792B',
          bg: '#FEF3C7',
        };
      default:
        return {
          label: status,
          color: colors.neutral[500],
          bg: colors.neutral[100],
        };
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(currentLanguage === 'fr' ? 'fr-FR' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  const currentBookings = activeTab === 'active' ? activeBookings : pastBookings;

  // ─── Render ───────────────────────────────────────────────────────────────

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
            <Text style={styles.headerTitle}>{t('services.myServices')}</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Tab Row */}
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'active' && styles.tabActive]}
              onPress={() => setActiveTab('active')}
            >
              <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
                {t('services.activeServices')} ({activeBookings.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'past' && styles.tabActive]}
              onPress={() => setActiveTab('past')}
            >
              <Text style={[styles.tabText, activeTab === 'past' && styles.tabTextActive]}>
                {t('services.pastServices')} ({pastBookings.length})
              </Text>
            </TouchableOpacity>
          </View>

          {/* Booking Cards */}
          {currentBookings.length > 0 ? (
            currentBookings.map((booking) => {
              const statusCfg = getStatusConfig(booking.status);
              return (
                <View
                  key={booking.id}
                  style={[styles.bookingCard, activeTab === 'past' && { opacity: 0.7 }]}
                >
                  <View style={styles.bookingTop}>
                    <View style={styles.bookingIconContainer}>
                      <Ionicons name="briefcase-outline" size={24} color={colors.primary[500]} />
                    </View>
                    <View style={styles.bookingInfo}>
                      <Text style={styles.bookingName}>{booking.serviceName}</Text>
                      <View style={styles.providerRow}>
                        <Ionicons name="person-outline" size={14} color={colors.neutral[400]} />
                        <Text style={styles.providerName}>{booking.providerName}</Text>
                      </View>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
                      <Text style={[styles.statusBadgeText, { color: statusCfg.color }]}>
                        {statusCfg.label}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.bookingDetails}>
                    <View style={styles.detailRow}>
                      <Ionicons name="calendar-outline" size={16} color={colors.neutral[400]} />
                      <Text style={styles.detailText}>
                        {formatDate(booking.scheduledDate)}
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Ionicons name="time-outline" size={16} color={colors.neutral[400]} />
                      <Text style={styles.detailText}>
                        {formatTime(booking.scheduledDate)}
                        {booking.endDate ? ` - ${formatTime(booking.endDate)}` : ''}
                      </Text>
                    </View>
                    {booking.amount != null && (
                      <View style={styles.detailRow}>
                        <Ionicons name="cash-outline" size={16} color={colors.neutral[400]} />
                        <Text style={styles.detailText}>
                          ${booking.amount.toFixed(2)} {booking.currency}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Ionicons
                name={activeTab === 'active' ? 'briefcase-outline' : 'time-outline'}
                size={48}
                color={colors.neutral[300]}
              />
              <Text style={styles.emptyText}>
                {activeTab === 'active'
                  ? t('services.noActiveServices')
                  : t('services.noPastServices')}
              </Text>
            </View>
          )}

          <View style={{ height: spacing.xl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

// ─── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1B3A5C' },
  container: { flex: 1, backgroundColor: colors.gray[50] },

  // Header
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
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: { width: 40 },

  scrollView: { flex: 1 },
  content: { padding: spacing.lg },

  // Tabs
  tabRow: {
    flexDirection: 'row',
    backgroundColor: colors.neutral[100],
    borderRadius: 10,
    padding: 4,
    marginBottom: spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  tabTextActive: {
    color: colors.primary[500],
    fontWeight: typography.fontWeight.semibold,
  },

  // Booking Card
  bookingCard: {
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
  bookingTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookingIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  bookingInfo: { flex: 1 },
  bookingName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: 2,
  },
  providerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  providerName: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },

  // Booking Details
  bookingDetails: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.neutral[100],
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },

  // Empty
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[400],
    marginTop: spacing.md,
    textAlign: 'center',
  },
});
