import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useBookings, useTranslation } from '@/hooks';

type AmenityDetailsRoute = RouteProp<{ AmenityDetails: { id: string } }, 'AmenityDetails'>;

export const AmenityDetailsScreen = () => {
  const route = useRoute<AmenityDetailsRoute>();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { getAmenityById } = useBookings();

  const amenity = getAmenityById(route.params.id);

  if (!amenity) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{t('common.notFound')}</Text>
        <TouchableOpacity style={styles.backBtnAlt} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnAltText}>{t('common.ok')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const hasSpots = amenity.availableSpots > 0;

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
            <Text style={styles.headerTitle}>{amenity.name}</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Hero Image */}
          <View style={styles.heroCard}>
            <Image source={{ uri: amenity.image }} style={styles.heroImage} />
            <Text style={styles.heroName}>{amenity.name}</Text>
            <Text style={styles.heroDescription}>{amenity.description}</Text>
          </View>

          {/* Quick Info */}
          <View style={styles.quickInfoRow}>
            <View style={styles.quickInfoItem}>
              <Ionicons name="people-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.quickInfoValue}>{amenity.capacity}</Text>
              <Text style={styles.quickInfoLabel}>{t('bookings.capacity')}</Text>
            </View>
            <View style={styles.quickInfoDivider} />
            <View style={styles.quickInfoItem}>
              <Ionicons name="time-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.quickInfoValue}>{amenity.openTime} - {amenity.closeTime}</Text>
              <Text style={styles.quickInfoLabel}>Horaires</Text>
            </View>
            <View style={styles.quickInfoDivider} />
            <View style={styles.quickInfoItem}>
              <Ionicons name="pricetag-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.quickInfoValue}>{amenity.pricing || t('bookings.free')}</Text>
              <Text style={styles.quickInfoLabel}>{t('bookings.pricing')}</Text>
            </View>
          </View>

          {/* Availability */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="pulse-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.cardTitle}>{t('bookings.availability')}</Text>
            </View>
            <View style={styles.availabilityRow}>
              <View style={styles.availabilityBar}>
                <View
                  style={[
                    styles.availabilityFill,
                    {
                      width: `${(amenity.availableSpots / amenity.capacity) * 100}%`,
                      backgroundColor: hasSpots ? colors.success[500] : colors.error[500],
                    },
                  ]}
                />
              </View>
              <Text style={[styles.availabilityText, { color: hasSpots ? colors.success[600] : colors.error[600] }]}>
                {t('bookings.capacityIndicator', { available: amenity.availableSpots, total: amenity.capacity })}
              </Text>
            </View>
          </View>

          {/* Rules */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.cardTitle}>{t('bookings.rules')}</Text>
            </View>
            {amenity.rules.map((rule, index) => (
              <View key={index} style={styles.ruleRow}>
                <View style={styles.ruleDot} />
                <Text style={styles.ruleText}>{rule}</Text>
              </View>
            ))}
          </View>

          {/* Book Button */}
          <TouchableOpacity
            style={[styles.bookButton, !hasSpots && styles.bookButtonWaitlist]}
            onPress={() => navigation.navigate('BookingsMain' as never, { preselectedAmenityId: amenity.id } as never)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={hasSpots ? 'calendar-outline' : 'time-outline'}
              size={20}
              color="#FFFFFF"
            />
            <Text style={styles.bookButtonText}>
              {hasSpots ? t('bookings.bookNow') : t('bookings.joinWaitlist')}
            </Text>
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
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50], gap: spacing.md },
  errorText: { fontSize: typography.fontSize.lg, color: colors.text.secondary },
  backBtnAlt: { backgroundColor: colors.primary[500], paddingHorizontal: spacing.xl, paddingVertical: spacing.sm, borderRadius: 12 },
  backBtnAltText: { color: '#FFFFFF', fontWeight: typography.fontWeight.semibold },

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

  // Hero
  heroCard: {
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.xl, alignItems: 'center',
    marginBottom: spacing.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 4,
  },
  heroImage: {
    width: '100%', height: 180, borderRadius: 12,
    marginBottom: spacing.md, resizeMode: 'cover',
  },
  heroName: { fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold, color: colors.text.primary, marginBottom: spacing.sm },
  heroDescription: { fontSize: typography.fontSize.sm, color: colors.text.secondary, textAlign: 'center', lineHeight: 20 },

  // Quick Info
  quickInfoRow: {
    flexDirection: 'row', backgroundColor: colors.white, borderRadius: 16, padding: spacing.lg,
    marginBottom: spacing.lg, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  quickInfoItem: { flex: 1, alignItems: 'center', gap: 4 },
  quickInfoDivider: { width: 1, height: 40, backgroundColor: colors.neutral[200] },
  quickInfoValue: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: colors.text.primary, textAlign: 'center' },
  quickInfoLabel: { fontSize: typography.fontSize.xs, color: colors.neutral[400] },

  // Cards
  card: {
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.lg, marginBottom: spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.md },
  cardTitle: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, color: colors.text.primary },

  // Availability
  availabilityRow: { gap: spacing.sm },
  availabilityBar: { height: 8, backgroundColor: colors.neutral[100], borderRadius: 4, overflow: 'hidden' },
  availabilityFill: { height: '100%', borderRadius: 4 },
  availabilityText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, textAlign: 'center' },

  // Rules
  ruleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  ruleDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary[400], marginTop: 6 },
  ruleText: { flex: 1, fontSize: typography.fontSize.sm, color: colors.text.secondary, lineHeight: 20 },

  // Book button
  bookButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.primary[500], paddingVertical: 16, borderRadius: 14, marginTop: spacing.md,
    shadowColor: colors.primary[500], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  bookButtonWaitlist: { backgroundColor: '#F59E0B' },
  bookButtonText: { fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
});
