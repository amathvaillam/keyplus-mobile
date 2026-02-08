import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useRequests, useTranslation } from '@/hooks';
import { RequestCategory, RequestPriority } from '@/types/request.types';

const CATEGORY_OPTIONS: { key: RequestCategory; icon: string }[] = [
  { key: 'maintenance', icon: 'build-outline' },
  { key: 'security', icon: 'shield-outline' },
  { key: 'cleanliness', icon: 'sparkles-outline' },
  { key: 'other', icon: 'ellipsis-horizontal-outline' },
];

const PRIORITY_OPTIONS: RequestPriority[] = ['low', 'medium', 'high'];

const PRIORITY_COLORS: Record<RequestPriority, string> = {
  low: '#22C55E',
  medium: '#F59E0B',
  high: '#EF4444',
};

export const CreateRequestScreen = () => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { createRequest } = useRequests();

  const [category, setCategory] = useState<RequestCategory | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<RequestPriority>('medium');
  const [hasPhoto, setHasPhoto] = useState(false);

  const handleSubmit = () => {
    if (!category || !title.trim() || !description.trim()) {
      showAlert(t('common.error'), t('requests.fillRequired'));
      return;
    }

    const req = createRequest({
      category,
      title: title.trim(),
      description: description.trim(),
      priority,
      image: hasPhoto ? 'https://picsum.photos/id/139/600/400' : undefined,
    });

    showAlert(
      t('requests.requestCreated'),
      t('requests.requestCreatedMsg', { ticket: req.ticketNumber }),
      [{ text: t('common.ok'), onPress: () => navigation.goBack() }]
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
            <Text style={styles.headerTitle}>{t('requests.createRequest')}</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Category Selection */}
          <View style={styles.card}>
            <Text style={styles.label}>{t('requests.category')} *</Text>
            <View style={styles.categoryGrid}>
              {CATEGORY_OPTIONS.map((opt) => {
                const isActive = category === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[styles.categoryCard, isActive && styles.categoryCardActive]}
                    onPress={() => setCategory(opt.key)}
                  >
                    <View style={[styles.categoryIcon, isActive && styles.categoryIconActive]}>
                      <Ionicons
                        name={opt.icon as any}
                        size={24}
                        color={isActive ? '#FFFFFF' : colors.primary[500]}
                      />
                    </View>
                    <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
                      {t(`requests.${opt.key}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Title */}
          <View style={styles.card}>
            <Text style={styles.label}>{t('requests.requestTitle')} *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder={t('requests.titlePlaceholder')}
              placeholderTextColor={colors.neutral[400]}
            />
          </View>

          {/* Description */}
          <View style={styles.card}>
            <Text style={styles.label}>{t('requests.description')} *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder={t('requests.descriptionPlaceholder')}
              placeholderTextColor={colors.neutral[400]}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          {/* Priority */}
          <View style={styles.card}>
            <Text style={styles.label}>{t('requests.priority')}</Text>
            <View style={styles.priorityRow}>
              {PRIORITY_OPTIONS.map((p) => {
                const isActive = priority === p;
                const color = PRIORITY_COLORS[p];
                return (
                  <TouchableOpacity
                    key={p}
                    style={[
                      styles.priorityPill,
                      isActive && { backgroundColor: color, borderColor: color },
                    ]}
                    onPress={() => setPriority(p)}
                  >
                    <View style={[styles.priorityDot, { backgroundColor: isActive ? '#FFFFFF' : color }]} />
                    <Text style={[styles.priorityText, isActive && { color: '#FFFFFF' }]}>
                      {t(`requests.${p}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Photo */}
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.photoBtn}
              onPress={() => setHasPhoto(!hasPhoto)}
            >
              <Ionicons
                name={hasPhoto ? 'checkmark-circle' : 'camera-outline'}
                size={24}
                color={hasPhoto ? '#22C55E' : colors.primary[500]}
              />
              <Text style={[styles.photoBtnText, hasPhoto && { color: '#22C55E' }]}>
                {hasPhoto ? t('requests.photoAdded') : t('requests.addPhoto')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, (!category || !title.trim()) && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            activeOpacity={0.8}
          >
            <Ionicons name="paper-plane-outline" size={20} color="#FFFFFF" />
            <Text style={styles.submitBtnText}>{t('requests.submitRequest')}</Text>
          </TouchableOpacity>

          <View style={{ height: spacing.xl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1B3A5C' },
  container: { flex: 1, backgroundColor: colors.gray[50] },

  gradientHeader: {
    paddingTop: 16, paddingBottom: 20, paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
  placeholder: { width: 40 },

  scrollView: { flex: 1 },
  content: { padding: spacing.lg },

  card: {
    backgroundColor: colors.white, borderRadius: 14, padding: spacing.lg, marginBottom: spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  label: {
    fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: colors.text.primary,
    marginBottom: spacing.sm,
  },

  // Category Grid
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  categoryCard: {
    width: '47%' as any, flexBasis: '47%' as any,
    alignItems: 'center', paddingVertical: 16, borderRadius: 14,
    borderWidth: 2, borderColor: colors.primary[100], backgroundColor: colors.white,
  },
  categoryCardActive: { borderColor: colors.primary[500], backgroundColor: colors.primary[50] },
  categoryIcon: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary[50],
    justifyContent: 'center', alignItems: 'center', marginBottom: 8,
  },
  categoryIconActive: { backgroundColor: colors.primary[500] },
  categoryText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, color: colors.text.secondary },
  categoryTextActive: { color: colors.primary[500] },

  // Input
  input: {
    backgroundColor: colors.gray[50], borderWidth: 1.5, borderColor: colors.border.light,
    borderRadius: 12, padding: spacing.md, fontSize: typography.fontSize.base, color: colors.text.primary,
  },
  textArea: { minHeight: 120 },

  // Priority
  priorityRow: { flexDirection: 'row', gap: 10 },
  priorityPill: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 12, borderRadius: 12, borderWidth: 2, borderColor: colors.neutral[200],
  },
  priorityDot: { width: 8, height: 8, borderRadius: 4 },
  priorityText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: colors.text.primary },

  // Photo
  photoBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 16, borderWidth: 2, borderColor: colors.primary[200],
    borderStyle: 'dashed', borderRadius: 14,
  },
  photoBtnText: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: colors.primary[500] },

  // Submit
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.primary[500], paddingVertical: 16, borderRadius: 14, marginTop: spacing.sm,
    shadowColor: colors.primary[500], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  submitBtnDisabled: { opacity: 0.4 },
  submitBtnText: { fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
});
