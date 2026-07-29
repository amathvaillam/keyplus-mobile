import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useDocuments, useTranslation } from '@/hooks';
import { GedDocument } from '@/repositories/DocumentRepository';
import { documentRepository } from '@/repositories/DocumentRepository';

const CATEGORY_LABELS: Record<string, Record<string, string>> = {
  fr: {
    general: 'Général',
    legal: 'Juridique',
    financial: 'Financier',
    technical: 'Technique',
    rules: 'Règlement',
    minutes: 'PV',
    insurance: 'Assurances',
    contracts: 'Contrats',
  },
  en: {
    general: 'General',
    legal: 'Legal',
    financial: 'Financial',
    technical: 'Technical',
    rules: 'Rules',
    minutes: 'Minutes',
    insurance: 'Insurance',
    contracts: 'Contracts',
  },
};

const TYPE_ICONS: Record<string, string> = {
  PDF: 'document-text-outline',
  Word: 'document-outline',
  Excel: 'grid-outline',
  Image: 'image-outline',
  Video: 'videocam-outline',
  Document: 'document-outline',
};

const CATEGORY_COLORS: Record<string, string> = {
  general: '#6366F1',
  legal: '#8B5CF6',
  financial: '#F59E0B',
  technical: '#3B82F6',
  rules: '#10B981',
  minutes: '#EC4899',
  insurance: '#14B8A6',
  contracts: '#EF4444',
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function formatDate(dateStr: string, lang: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const DocumentsScreen = () => {
  const navigation = useNavigation();
  const { t, currentLanguage } = useTranslation();
  const lang = currentLanguage || 'fr';

  const {
    filteredDocuments,
    categories,
    isLoading,
    refetch,
    searchQuery,
    setSearchQuery,
    activeTab,
    setActiveTab,
    categoryFilter,
    setCategoryFilter,
    publicDocs,
    myDocs,
  } = useDocuments();

  const mainTabs = [
    { key: 'all' as const, label: t('documents.all') },
    { key: 'residence' as const, label: t('documents.residence'), count: publicDocs.length },
    { key: 'myDocs' as const, label: t('documents.myDocs'), count: myDocs.length },
  ];

  const catLabels = CATEGORY_LABELS[lang] || CATEGORY_LABELS.fr;

  const handleDownload = (doc: GedDocument) => {
    const url = documentRepository.getDownloadUrl(doc.id);
    Linking.openURL(url);
  };

  const renderDocumentItem = (doc: GedDocument) => {
    const iconName = TYPE_ICONS[doc.typeLabel] || 'document-outline';
    const catColor = CATEGORY_COLORS[doc.category] || '#6366F1';

    return (
      <TouchableOpacity
        key={doc.id}
        style={styles.docItem}
        onPress={() => handleDownload(doc)}
        activeOpacity={0.7}
      >
        <View style={[styles.docIconContainer, { backgroundColor: catColor + '15' }]}>
          <Ionicons name={iconName as any} size={22} color={catColor} />
        </View>
        <View style={styles.docInfo}>
          <Text style={styles.docName} numberOfLines={1}>
            {doc.title}
          </Text>
          <View style={styles.docMeta}>
            <View style={[styles.catBadge, { backgroundColor: catColor + '18' }]}>
              <Text style={[styles.catBadgeText, { color: catColor }]}>
                {catLabels[doc.category] || doc.category}
              </Text>
            </View>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaText}>{doc.typeLabel}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaText}>{formatFileSize(doc.fileSize)}</Text>
          </View>
          <Text style={styles.docDate}>{formatDate(doc.createdAt, lang)}</Text>
        </View>
        <Ionicons name="download-outline" size={20} color={colors.neutral[400]} />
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

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={refetch} />
          }
        >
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
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color={colors.neutral[400]} />
              </TouchableOpacity>
            )}
          </View>

          {/* Main Tabs (All / Résidence / Mes docs) */}
          <View style={styles.tabRow}>
            {mainTabs.map((tab) => {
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
                  {tab.count !== undefined && tab.count > 0 && (
                    <View style={[styles.tabCount, isActive && styles.tabCountActive]}>
                      <Text style={[styles.tabCountText, isActive && styles.tabCountTextActive]}>
                        {tab.count}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Category Chips */}
          {categories.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              <TouchableOpacity
                style={[styles.chip, !categoryFilter && styles.chipActive]}
                onPress={() => setCategoryFilter(null)}
              >
                <Text style={[styles.chipText, !categoryFilter && styles.chipTextActive]}>
                  {t('documents.allCategories')}
                </Text>
              </TouchableOpacity>
              {categories.map((cat) => {
                const isActive = categoryFilter === cat;
                const catColor = CATEGORY_COLORS[cat] || '#6366F1';
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.chip, isActive && { backgroundColor: catColor, borderColor: catColor }]}
                    onPress={() => setCategoryFilter(isActive ? null : cat)}
                  >
                    <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                      {catLabels[cat] || cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {/* Document List */}
          {isLoading ? (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color={colors.primary[500]} />
            </View>
          ) : filteredDocuments.length > 0 ? (
            <View style={styles.docList}>
              {filteredDocuments.map(renderDocumentItem)}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="folder-open-outline" size={48} color={colors.neutral[300]} />
              <Text style={styles.emptyText}>{t('documents.noDocuments')}</Text>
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
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  // Header
  gradientHeader: {
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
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
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: { width: 40 },

  scrollView: { flex: 1 },
  content: { padding: spacing.lg },

  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    padding: 0,
  },

  // Main Tabs
  tabRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.md,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  tabPillActive: {
    backgroundColor: '#1B3A5C',
  },
  tabPillText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  tabPillTextActive: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeight.bold,
  },
  tabCount: {
    backgroundColor: colors.neutral[200],
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
    minWidth: 20,
    alignItems: 'center',
  },
  tabCountActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  tabCountText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.neutral[600],
  },
  tabCountTextActive: {
    color: '#FFFFFF',
  },

  // Category Chips
  chipsRow: {
    gap: 8,
    paddingBottom: spacing.md,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  chipActive: {
    backgroundColor: '#1B3A5C',
    borderColor: '#1B3A5C',
  },
  chipText: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[600],
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // Document List
  docList: {
    gap: 8,
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: spacing.md,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  docIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docInfo: { flex: 1 },
  docName: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: 4,
  },
  docMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  catBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  catBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  metaDot: {
    fontSize: 10,
    color: colors.neutral[300],
  },
  metaText: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[400],
  },
  docDate: {
    fontSize: 11,
    color: colors.neutral[400],
  },

  // States
  centered: {
    paddingVertical: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[400],
    marginTop: spacing.md,
  },
});
