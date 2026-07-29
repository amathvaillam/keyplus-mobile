import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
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
import { GedDocument, documentRepository } from '@/repositories/DocumentRepository';

const TYPE_ICONS: Record<string, string> = {
  PDF: 'document-text-outline',
  Word: 'document-outline',
  Excel: 'grid-outline',
  Image: 'image-outline',
  Video: 'videocam-outline',
  Document: 'document-outline',
};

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

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export const DocumentsScreen = () => {
  const navigation = useNavigation();
  const { t, currentLanguage } = useTranslation();
  const lang = currentLanguage || 'fr';
  const catLabels = CATEGORY_LABELS[lang] || CATEGORY_LABELS.fr;

  const {
    filteredDocuments,
    categories,
    isLoading,
    refetch,
    categoryFilter,
    setCategoryFilter,
    activeTab,
    setActiveTab,
  } = useDocuments();

  // Force residence tab for hub context (public docs)
  React.useEffect(() => {
    setActiveTab('residence');
  }, []);

  const handleDownload = (doc: GedDocument) => {
    const url = documentRepository.getDownloadUrl(doc.id);
    Linking.openURL(url);
  };

  const renderItem = ({ item }: { item: GedDocument }) => (
    <TouchableOpacity style={styles.docItem} onPress={() => handleDownload(item)} activeOpacity={0.7}>
      <View style={styles.docIcon}>
        <Ionicons
          name={(TYPE_ICONS[item.typeLabel] || 'document-outline') as any}
          size={24}
          color={colors.primary[500]}
        />
      </View>
      <View style={styles.docInfo}>
        <Text style={styles.docTitle} numberOfLines={1}>{item.title}</Text>
        <View style={styles.docMeta}>
          <Text style={styles.docMetaText}>
            {catLabels[item.category] || item.category}
          </Text>
          <Text style={styles.docMetaDot}>·</Text>
          <Text style={styles.docMetaText}>{formatFileSize(item.fileSize)}</Text>
          <Text style={styles.docMetaDot}>·</Text>
          <Text style={styles.docMetaText}>
            {new Date(item.createdAt).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US')}
          </Text>
        </View>
      </View>
      <Ionicons name="download-outline" size={20} color={colors.neutral[400]} />
    </TouchableOpacity>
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
            <Text style={styles.headerTitle}>{t('documents.documents')}</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>

        {/* Category filter chips */}
        <View style={styles.chipsRow}>
          <TouchableOpacity
            style={[styles.chip, !categoryFilter && styles.chipActive]}
            onPress={() => setCategoryFilter(null)}
          >
            <Text style={[styles.chipText, !categoryFilter && styles.chipTextActive]}>
              {t('documents.allCategories')}
            </Text>
          </TouchableOpacity>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, categoryFilter === cat && styles.chipActive]}
              onPress={() => setCategoryFilter(categoryFilter === cat ? null : cat)}
            >
              <Text style={[styles.chipText, categoryFilter === cat && styles.chipTextActive]}>
                {catLabels[cat] || cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* List */}
        {isLoading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
          </View>
        ) : filteredDocuments.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons name="folder-open-outline" size={48} color={colors.neutral[300]} />
            <Text style={styles.emptyText}>{t('documents.noDocuments')}</Text>
          </View>
        ) : (
          <FlatList
            data={filteredDocuments}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            refreshControl={
              <RefreshControl refreshing={false} onRefresh={refetch} />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F5F6FA' },
  container: { flex: 1 },
  gradientHeader: { paddingTop: spacing.md, paddingBottom: spacing.lg, paddingHorizontal: spacing.md },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: typography.fontSize.xl, fontWeight: '700', color: '#FFFFFF' },
  chipsRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
  },
  chip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.neutral[200],
  },
  chipActive: { backgroundColor: '#1B3A5C', borderColor: '#1B3A5C' },
  chipText: { fontSize: typography.fontSize.xs, color: colors.neutral[600] },
  chipTextActive: { color: '#FFFFFF', fontWeight: '600' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: typography.fontSize.sm, color: colors.neutral[400], marginTop: spacing.sm },
  listContent: { padding: spacing.md },
  separator: { height: 1, backgroundColor: colors.neutral[100], marginVertical: 2 },
  docItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#FFFFFF', borderRadius: 12, padding: spacing.md,
  },
  docIcon: {
    width: 44, height: 44, borderRadius: 10, backgroundColor: colors.primary[50],
    justifyContent: 'center', alignItems: 'center',
  },
  docInfo: { flex: 1 },
  docTitle: { fontSize: typography.fontSize.sm, fontWeight: '600', color: colors.text.primary },
  docMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  docMetaText: { fontSize: typography.fontSize.xs, color: colors.neutral[400] },
  docMetaDot: { fontSize: 10, color: colors.neutral[300] },
});

export default DocumentsScreen;
