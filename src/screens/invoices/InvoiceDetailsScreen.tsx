import React from 'react';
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
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useInvoices, useTranslation } from '@/hooks';
import { showAlert } from '@/utils/alert';

type DetailsRoute = RouteProp<{ InvoiceDetails: { id: string } }, 'InvoiceDetails'>;

const getStatusConfig = (status: string) => {
  switch (status) {
    case 'paid': return { label: 'Paid', bg: '#E8F8EF', text: '#16A34A' };
    case 'due': return { label: 'Due', bg: '#FEF3E2', text: '#E8792B' };
    case 'overdue': return { label: 'Overdue', bg: '#FDE8E8', text: '#EF4444' };
    default: return { label: status, bg: colors.neutral[100], text: colors.neutral[500] };
  }
};

export const InvoiceDetailsScreen = () => {
  const route = useRoute<DetailsRoute>();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { getInvoiceById } = useInvoices();

  const invoice = getInvoiceById(route.params.id);

  if (!invoice) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.neutral[300]} />
        <Text style={styles.errorText}>{t('common.notFound')}</Text>
        <TouchableOpacity style={styles.backBtnAlt} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnAltText}>{t('common.ok')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const statusCfg = getStatusConfig(invoice.status);

  const formatAmount = (amount: number) => `$${amount.toFixed(2)}`;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const handleDownloadPdf = () => {
    showAlert(t('common.info'), t('common.comingSoon'));
  };

  const handlePayNow = () => {
    showAlert(t('common.info'), t('invoices.paymentComingSoon'));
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
            <Text style={styles.headerTitle}>{t('invoices.invoiceDetails')}</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Invoice Number + Status Card */}
          <View style={styles.card}>
            <View style={styles.invoiceHeaderRow}>
              <View style={styles.invoiceHeaderLeft}>
                <Text style={styles.invoiceNumberLabel}>{t('invoices.invoiceNumber')}</Text>
                <Text style={styles.invoiceNumber}>{invoice.invoiceNumber}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
                <Text style={[styles.statusBadgeText, { color: statusCfg.text }]}>
                  {statusCfg.label.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>

          {/* Details Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('invoices.details')}</Text>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{t('invoices.description')}</Text>
              <Text style={styles.detailValue}>{invoice.description}</Text>
            </View>

            <View style={styles.detailDivider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{t('invoices.amount')}</Text>
              <Text style={styles.detailValueBold}>{formatAmount(invoice.amount)}</Text>
            </View>

            <View style={styles.detailDivider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{t('invoices.issueDate')}</Text>
              <Text style={styles.detailValue}>{formatDate(invoice.issueDate)}</Text>
            </View>

            <View style={styles.detailDivider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{t('invoices.dueDate')}</Text>
              <Text style={styles.detailValue}>{formatDate(invoice.dueDate)}</Text>
            </View>

            {invoice.paidDate && (
              <>
                <View style={styles.detailDivider} />
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{t('invoices.paidDate')}</Text>
                  <Text style={[styles.detailValue, { color: '#16A34A' }]}>
                    {formatDate(invoice.paidDate)}
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Action Buttons */}
          <TouchableOpacity style={styles.primaryButton} onPress={handleDownloadPdf} activeOpacity={0.8}>
            <Ionicons name="download-outline" size={20} color="#FFFFFF" />
            <Text style={styles.primaryButtonText}>{t('invoices.downloadPdf')}</Text>
          </TouchableOpacity>

          {(invoice.status === 'due' || invoice.status === 'overdue') && (
            <TouchableOpacity style={styles.secondaryButton} onPress={handlePayNow} activeOpacity={0.8}>
              <Ionicons name="card-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.secondaryButtonText}>{t('invoices.payNow')}</Text>
            </TouchableOpacity>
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

  // Error state
  errorContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: colors.gray[50], gap: spacing.md,
  },
  errorText: { fontSize: typography.fontSize.lg, color: colors.text.secondary },
  backBtnAlt: {
    backgroundColor: colors.primary[500], paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm, borderRadius: 12,
  },
  backBtnAltText: { color: '#FFFFFF', fontWeight: typography.fontWeight.semibold },

  // Header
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

  // Card
  card: {
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.lg, marginBottom: spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  cardTitle: {
    fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold,
    color: colors.text.primary, marginBottom: spacing.md,
  },

  // Invoice Header
  invoiceHeaderRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  invoiceHeaderLeft: {},
  invoiceNumberLabel: {
    fontSize: typography.fontSize.xs, color: colors.neutral[400], marginBottom: 4,
  },
  invoiceNumber: {
    fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold,
    color: colors.primary[500],
  },
  statusBadge: {
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10,
  },
  statusBadgeText: {
    fontSize: 11, fontWeight: typography.fontWeight.bold, letterSpacing: 0.5,
  },

  // Detail Rows
  detailRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 10,
  },
  detailLabel: {
    fontSize: typography.fontSize.sm, color: colors.text.secondary,
  },
  detailValue: {
    fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary, textAlign: 'right', flex: 1, marginLeft: spacing.md,
  },
  detailValueBold: {
    fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold,
    color: colors.text.primary, textAlign: 'right',
  },
  detailDivider: {
    height: 1, backgroundColor: colors.neutral[100],
  },

  // Buttons
  primaryButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.primary[500], paddingVertical: 16, borderRadius: 14,
    marginBottom: spacing.sm,
    shadowColor: colors.primary[500], shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  primaryButtonText: {
    fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, color: '#FFFFFF',
  },
  secondaryButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1.5, borderColor: colors.primary[500], paddingVertical: 16,
    borderRadius: 14, backgroundColor: colors.white,
  },
  secondaryButtonText: {
    fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold,
    color: colors.primary[500],
  },
});
