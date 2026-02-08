import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useDocuments, useTranslation } from '@/hooks';
import { ResidenceDocument } from '@/types/document.types';

const getDocIcon = (fileType: string): string => {
  switch (fileType) {
    case 'pdf': return 'document-text-outline';
    case 'image': return 'image-outline';
    case 'doc': return 'document-outline';
    default: return 'document-outline';
  }
};

const getFileTypeBadgeColor = (fileType: string) => {
  switch (fileType) {
    case 'pdf': return { bg: '#FEF3E2', text: '#E8792B' };
    case 'doc': return { bg: '#DBEAFE', text: '#2563EB' };
    case 'image': return { bg: '#DCFCE7', text: '#16A34A' };
    default: return { bg: colors.neutral[100], text: colors.neutral[500] };
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'residence': return { bg: colors.primary[50], text: colors.primary[500] };
    case 'payments': return { bg: '#FEF3E2', text: '#E8792B' };
    default: return { bg: colors.neutral[100], text: colors.neutral[500] };
  }
};

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const DocumentsScreen = () => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const {
    documents,
    filteredDocuments,
    recentFiles,
    searchQuery,
    setSearchQuery,
    activeTab,
    setActiveTab,
  } = useDocuments();

  const tabs = [
    { key: 'all' as const, label: t('documents.all') },
    { key: 'residence' as const, label: t('documents.residence') },
    { key: 'payments' as const, label: t('documents.payments') },
  ];

  const renderRecentCard = (doc: ResidenceDocument) => {
    const typeCfg = getFileTypeBadgeColor(doc.fileType);
    const catCfg = getCategoryColor(doc.category);

    return (
      <View key={doc.id} style={styles.recentCard}>
        <View style={styles.recentIconContainer}>
          <Ionicons name={getDocIcon(doc.fileType) as any} size={28} color={colors.primary[500]} />
        </View>
        <Text style={styles.recentName} numberOfLines={1}>{doc.name}</Text>
        <View style={styles.recentBadgeRow}>
          <View style={[styles.fileTypeBadge, { backgroundColor: typeCfg.bg }]}>
            <Text style={[styles.fileTypeBadgeText, { color: typeCfg.text }]}>
              {doc.fileType.toUpperCase()}
            </Text>
          </View>
          <View style={[styles.categoryChip, { backgroundColor: catCfg.bg }]}>
            <Text style={[styles.categoryChipText, { color: catCfg.text }]}>
              {doc.category}
            </Text>
          </View>
        </View>
        <Text style={styles.recentDescription} numberOfLines={1}>{doc.description}</Text>
        <View style={styles.recentMeta}>
          <Text style={styles.recentDate}>{formatDate(doc.uploadDate)}</Text>
          <Text style={styles.recentSize}>{doc.fileSize}</Text>
        </View>
      </View>
    );
  };

  const renderDocumentItem = (doc: ResidenceDocument) => {
    return (
      <TouchableOpacity key={doc.id} style={styles.docItem} activeOpacity={0.7}>
        <View style={styles.docIconContainer}>
          <Ionicons name={getDocIcon(doc.fileType) as any} size={24} color={colors.primary[500]} />
        </View>
        <View style={styles.docInfo}>
          <View style={styles.docTitleRow}>
            <Text style={styles.docName} numberOfLines={1}>{doc.name}</Text>
            <Text style={styles.docSize}>{doc.fileSize}</Text>
          </View>
          <Text style={styles.docDate}>{formatDate(doc.uploadDate)}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.neutral[400]} />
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
            <Text style={styles.headerTitle}>{t('documents.title')}</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Ionicons name="search-outline" size={20} color={colors.neutral[400]} />
            <TextInput
              style={styles.searchInput}
              placeholder={t('documents.searchPlaceholder')}
              placeholderTextColor={colors.neutral[400]}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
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
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Recent Files Section */}
          {recentFiles.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('documents.recentFiles')}</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.recentScroll}
              >
                {recentFiles.map(renderRecentCard)}
              </ScrollView>
            </View>
          )}

          {/* Documents Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('documents.documents')}</Text>
            {filteredDocuments.length > 0 ? (
              filteredDocuments.map(renderDocumentItem)
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="document-text-outline" size={48} color={colors.neutral[300]} />
                <Text style={styles.emptyText}>{t('documents.noDocuments')}</Text>
              </View>
            )}
          </View>

          <View style={{ height: spacing.xl }} />
        </ScrollView>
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

  scrollView: { flex: 1 },
  content: { padding: spacing.lg },

  // Search
  searchContainer: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.neutral[100], borderRadius: 12,
    paddingHorizontal: spacing.md, paddingVertical: 12,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1, fontSize: typography.fontSize.sm, color: colors.text.primary,
    padding: 0,
  },

  // Tabs
  tabRow: {
    flexDirection: 'row', gap: 8, marginBottom: spacing.lg,
  },
  tabPill: {
    paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20,
    backgroundColor: colors.neutral[100],
  },
  tabPillActive: {
    backgroundColor: colors.primary[500],
  },
  tabPillText: {
    fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  tabPillTextActive: {
    color: '#FFFFFF', fontWeight: typography.fontWeight.bold,
  },

  // Section
  section: { marginBottom: spacing.lg },
  sectionTitle: {
    fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold,
    color: colors.text.primary, marginBottom: spacing.md,
  },

  // Recent Files (horizontal scroll)
  recentScroll: { gap: 12 },
  recentCard: {
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.md,
    width: 180,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  recentIconContainer: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: colors.primary[50],
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  recentName: {
    fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold,
    color: colors.text.primary, marginBottom: 6,
  },
  recentBadgeRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6,
  },
  fileTypeBadge: {
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6,
  },
  fileTypeBadgeText: {
    fontSize: 10, fontWeight: typography.fontWeight.bold,
  },
  categoryChip: {
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6,
  },
  categoryChipText: {
    fontSize: 10, fontWeight: typography.fontWeight.semibold, textTransform: 'capitalize',
  },
  recentDescription: {
    fontSize: typography.fontSize.xs, color: colors.text.secondary,
    marginBottom: 6, lineHeight: 16,
  },
  recentMeta: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  recentDate: {
    fontSize: 10, color: colors.neutral[400],
  },
  recentSize: {
    fontSize: 10, color: colors.neutral[400],
  },

  // Document List Items
  docItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.md,
    marginBottom: spacing.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  docIconContainer: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: colors.primary[50],
    alignItems: 'center', justifyContent: 'center',
    marginRight: spacing.md,
  },
  docInfo: { flex: 1, marginRight: spacing.sm },
  docTitleRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 4,
  },
  docName: {
    fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold,
    color: colors.text.primary, flex: 1, marginRight: 8,
  },
  docSize: {
    fontSize: typography.fontSize.xs, color: colors.neutral[400],
  },
  docDate: {
    fontSize: typography.fontSize.xs, color: colors.text.secondary,
  },

  // Empty
  emptyState: { alignItems: 'center', paddingVertical: spacing['3xl'] },
  emptyText: { fontSize: typography.fontSize.base, color: colors.neutral[400], marginTop: spacing.md },
});
