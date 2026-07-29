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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useServices, useTranslation } from '@/hooks';
import { ServiceCategory } from '@/types/service.types';

// ─── Category Config ────────────────────────────────────────────────────────

const CATEGORIES: { key: ServiceCategory; icon: string; color: string; labelKey: string }[] = [
  { key: 'cleaning', icon: 'sparkles', color: '#3B82F6', labelKey: 'services.cleaning' },
  { key: 'home_repair', icon: 'hammer', color: '#E8792B', labelKey: 'services.homeRepair' },
  { key: 'delivery', icon: 'bicycle', color: '#16A34A', labelKey: 'services.delivery' },
  { key: 'pet_care', icon: 'paw', color: '#8B5CF6', labelKey: 'services.petCare' },
];

// ─── Main Component ─────────────────────────────────────────────────────────

export const ServicesScreen = () => {
  const navigation = useNavigation();
  const { t, currentLanguage } = useTranslation();
  const {
    filteredServices,
    popularServices,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
  } = useServices();

  const [activeTab, setActiveTab] = useState<'recommendations' | 'popular'>('recommendations');

  const displayedServices = activeTab === 'popular' ? popularServices : filteredServices;

  const handleCategoryPress = (category: ServiceCategory) => {
    setSelectedCategory(selectedCategory === category ? null : category);
  };

  const formatPrice = (service: typeof displayedServices[0]) => {
    if (service.pricingType === 'fixed' && service.price != null) {
      return `${t('services.from')} $${service.price}`;
    }
    if (service.pricingType === 'hourly' && service.price != null) {
      const base = `$${service.price}${t('services.perHour')}`;
      return service.minHours ? `${base} (min. ${service.minHours}h)` : base;
    }
    return t('services.getQuote');
  };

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
          <View style={styles.headerRow}>
            <View style={styles.headerTitleLeft}>
              <Ionicons name="storefront-outline" size={24} color="#FFFFFF" />
              <Text style={styles.headerTitle}>{t('services.title')}</Text>
            </View>
            <TouchableOpacity
              style={styles.myBookingsBtn}
              onPress={() => navigation.navigate('MyServices' as never)}
              activeOpacity={0.7}
            >
              <Ionicons name="receipt-outline" size={14} color="#FFFFFF" />
              <Text style={styles.myBookingsBtnText}>
                {currentLanguage === 'fr' ? 'Mes réservations' : 'My bookings'}
              </Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color={colors.neutral[400]} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder={t('services.searchPlaceholder')}
              placeholderTextColor={colors.neutral[400]}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Tab Row */}
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'recommendations' && styles.tabActive]}
              onPress={() => setActiveTab('recommendations')}
            >
              <Text style={[styles.tabText, activeTab === 'recommendations' && styles.tabTextActive]}>
                {t('services.recommendations')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'popular' && styles.tabActive]}
              onPress={() => setActiveTab('popular')}
            >
              <Text style={[styles.tabText, activeTab === 'popular' && styles.tabTextActive]}>
                {t('services.popular')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Category Row */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
          >
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.key;
              return (
                <TouchableOpacity
                  key={cat.key}
                  style={styles.categoryItem}
                  onPress={() => handleCategoryPress(cat.key)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.categoryCircle,
                      { backgroundColor: isActive ? cat.color : `${cat.color}20` },
                    ]}
                  >
                    <Ionicons
                      name={cat.icon as any}
                      size={24}
                      color={isActive ? '#FFFFFF' : cat.color}
                    />
                  </View>
                  <Text
                    style={[
                      styles.categoryLabel,
                      isActive && { color: cat.color, fontWeight: typography.fontWeight.bold },
                    ]}
                  >
                    {t(cat.labelKey)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Top Services */}
          <Text style={styles.sectionTitle}>{t('services.topServices')}</Text>

          {displayedServices.length > 0 ? (
            displayedServices.map((service) => (
              <TouchableOpacity
                key={service.id}
                style={styles.serviceCard}
                activeOpacity={0.85}
                onPress={() =>
                  navigation.navigate('ServiceDetails' as never, { id: service.id } as never)
                }
              >
                <Image source={{ uri: service.image }} style={styles.serviceImage} />
                <View style={styles.serviceContent}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <View style={styles.providerRow}>
                    <Ionicons name="person-circle-outline" size={16} color={colors.neutral[400]} />
                    <Text style={styles.providerName}>{service.provider}</Text>
                  </View>
                  <Text style={styles.serviceDescription} numberOfLines={1}>
                    {service.description}
                  </Text>
                  <View style={styles.serviceFooter}>
                    <Text style={styles.servicePrice}>{formatPrice(service)}</Text>
                    <View style={styles.ratingRow}>
                      <Text style={styles.ratingText}>{service.rating}</Text>
                      <Ionicons name="star" size={14} color="#F59E0B" />
                      <Text style={styles.reviewCount}>({service.reviewCount})</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="search-outline" size={48} color={colors.neutral[300]} />
              <Text style={styles.emptyText}>{t('services.noServices')}</Text>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitleLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  myBookingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  myBookingsBtnText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  headerTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },

  scrollView: { flex: 1 },
  content: { padding: spacing.lg },

  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: { marginRight: spacing.sm },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },

  // Tabs
  tabRow: {
    flexDirection: 'row',
    backgroundColor: colors.neutral[100],
    borderRadius: 10,
    padding: 4,
    marginBottom: spacing.md,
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

  // Categories
  categoryRow: {
    flexDirection: 'row',
    gap: 16,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  categoryItem: {
    alignItems: 'center',
    width: 72,
  },
  categoryCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    textAlign: 'center',
  },

  // Section Title
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },

  // Service Card
  serviceCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    marginBottom: spacing.md,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  serviceImage: {
    width: '100%',
    height: 160,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    resizeMode: 'cover',
  },
  serviceContent: {
    padding: spacing.md,
  },
  serviceName: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: 4,
  },
  providerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  providerName: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  serviceDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[400],
    marginBottom: spacing.sm,
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  servicePrice: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary[500],
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  reviewCount: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[400],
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
  },
});
