import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useInvoices, useTranslation } from '@/hooks';
import { Invoice } from '@/types/invoice.types';

const getStatusConfig = (status: string) => {
  switch (status) {
    case 'paid': return { label: 'Paid', bg: '#E8F8EF', text: '#16A34A' };
    case 'due': return { label: 'Due', bg: '#FEF3E2', text: '#E8792B' };
    case 'overdue': return { label: 'Overdue', bg: '#FDE8E8', text: '#EF4444' };
    default: return { label: status, bg: colors.neutral[100], text: colors.neutral[500] };
  }
};

export const InvoicesScreen = () => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const {
    invoices,
    filteredInvoices,
    totalDue,
    activeTab,
    setActiveTab,
    paidInvoices,
    dueInvoices,
    overdueInvoices,
  } = useInvoices();

  const tabs = [
    { key: 'all' as const, label: t('invoices.all'), count: invoices.length },
    { key: 'paid' as const, label: t('invoices.paid'), count: paidInvoices.length },
    { key: 'due' as const, label: t('invoices.due'), count: dueInvoices.length },
    { key: 'overdue' as const, label: t('invoices.overdue'), count: overdueInvoices.length },
  ];

  const formatAmount = (amount: number) => `$${amount.toFixed(2)}`;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const renderInvoiceCard = ({ item: invoice }: { item: Invoice }) => {
    const statusCfg = getStatusConfig(invoice.status);

    return (
      <TouchableOpacity
        style={styles.invoiceCard}
        activeOpacity={0.7}
        onPress={() => navigation.navigate('InvoiceDetails' as never, { id: invoice.id } as never)}
      >
        <View style={styles.invoiceHeader}>
          <View style={styles.invoiceHeaderLeft}>
            <Text style={styles.invoiceNumber}>
              {t('invoices.invoiceNumber')}{invoice.invoiceNumber}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
              <Text style={[styles.statusBadgeText, { color: statusCfg.text }]}>
                {statusCfg.label.toUpperCase()}
              </Text>
            </View>
          </View>
          <Text style={styles.invoiceAmount}>{formatAmount(invoice.amount)}</Text>
        </View>
        <Text style={styles.invoiceDescription}>{invoice.description}</Text>
        <View style={styles.invoiceFooter}>
          <View style={styles.dueDateRow}>
            <Ionicons name="calendar-outline" size={14} color={colors.neutral[400]} />
            <Text style={styles.dueDateText}>
              {t('invoices.dueDate')}: {formatDate(invoice.dueDate)}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.neutral[400]} />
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
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{t('invoices.title')}</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryLeft}>
            <Text style={styles.summaryLabel}>{t('invoices.totalDue')}</Text>
            <Text style={styles.summaryAmount}>{formatAmount(totalDue)}</Text>
          </View>
          <View style={styles.summaryIconContainer}>
            <Ionicons name="wallet-outline" size={28} color="#E8792B" />
          </View>
        </View>

        {/* Tab Row */}
        <View style={styles.tabRow}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tabPill, isActive && styles.tabPillActive]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Text style={[styles.tabPillText, isActive && styles.tabPillTextActive]}>
                  {tab.label}
                </Text>
                <View style={[styles.tabCount, isActive && styles.tabCountActive]}>
                  <Text style={[styles.tabCountText, isActive && styles.tabCountTextActive]}>
                    {tab.count}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Invoice List */}
        <FlatList
          data={filteredInvoices}
          keyExtractor={(item) => item.id}
          renderItem={renderInvoiceCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={48} color={colors.neutral[300]} />
              <Text style={styles.emptyText}>{t('invoices.noInvoices')}</Text>
            </View>
          }
          ListFooterComponent={<View style={{ height: spacing.xl }} />}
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
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, color: '#FFFFFF',
    flex: 1, textAlign: 'center',
  },
  placeholder: { width: 40 },

  // Summary Card
  summaryCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.lg,
    marginHorizontal: spacing.lg, marginTop: -spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 4,
  },
  summaryLeft: {},
  summaryLabel: {
    fontSize: typography.fontSize.sm, color: '#E8792B',
    fontWeight: typography.fontWeight.semibold, marginBottom: 4,
  },
  summaryAmount: {
    fontSize: typography.fontSize['3xl'], fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  summaryIconContainer: {
    width: 52, height: 52, borderRadius: 16,
    backgroundColor: '#FEF3E2',
    alignItems: 'center', justifyContent: 'center',
  },

  // Tabs
  tabRow: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
  },
  tabPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: colors.neutral[100],
  },
  tabPillActive: {
    backgroundColor: colors.primary[500],
  },
  tabPillText: {
    fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  tabPillTextActive: {
    color: '#FFFFFF', fontWeight: typography.fontWeight.bold,
  },
  tabCount: {
    backgroundColor: colors.neutral[200], borderRadius: 10,
    paddingHorizontal: 6, paddingVertical: 1, minWidth: 20, alignItems: 'center',
  },
  tabCountActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  tabCountText: {
    fontSize: 10, fontWeight: typography.fontWeight.bold, color: colors.text.secondary,
  },
  tabCountTextActive: {
    color: '#FFFFFF',
  },

  // List
  listContent: { paddingHorizontal: spacing.lg },

  // Invoice Card
  invoiceCard: {
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.lg,
    marginBottom: spacing.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  invoiceHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: 8,
  },
  invoiceHeaderLeft: { flex: 1, marginRight: spacing.md },
  invoiceNumber: {
    fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold,
    color: colors.primary[500], marginBottom: 6,
  },
  statusBadge: {
    alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 10, fontWeight: typography.fontWeight.bold, letterSpacing: 0.5,
  },
  invoiceAmount: {
    fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  invoiceDescription: {
    fontSize: typography.fontSize.sm, color: colors.text.secondary,
    marginBottom: spacing.sm, lineHeight: 20,
  },
  invoiceFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderTopWidth: 1, borderTopColor: colors.neutral[100], paddingTop: spacing.sm,
  },
  dueDateRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  dueDateText: {
    fontSize: typography.fontSize.xs, color: colors.neutral[400],
  },

  // Empty
  emptyState: { alignItems: 'center', paddingVertical: spacing['3xl'] },
  emptyText: { fontSize: typography.fontSize.base, color: colors.neutral[400], marginTop: spacing.md },
});
