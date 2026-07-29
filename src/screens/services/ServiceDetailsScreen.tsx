import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useServices, useTranslation } from '@/hooks';

type DetailsRoute = RouteProp<{ ServiceDetails: { id: string } }, 'ServiceDetails'>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateTimeOptions(startHour = 7, endHour = 20, step = 30): string[] {
  const options: string[] = [];
  let h = startHour, m = 0;
  while (h * 60 + m <= endHour * 60) {
    options.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    m += step;
    if (m >= 60) { h += 1; m = 0; }
  }
  return options;
}

// ─── Main Component ─────────────────────────────────────────────────────────

export const ServiceDetailsScreen = () => {
  const route = useRoute<DetailsRoute>();
  const navigation = useNavigation();
  const { t, currentLanguage } = useTranslation();
  const { getServiceById, bookService, isBooking, activeBookings } = useServices();

  const service = getServiceById(route.params.id);

  // Booking form state
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [notes, setNotes] = useState('');

  if (!service) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={56} color={colors.neutral[300]} />
        <Text style={styles.errorText}>{t('common.notFound')}</Text>
        <TouchableOpacity style={styles.backBtnAlt} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnAltText}>{t('common.ok')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const formatPrice = () => {
    if (service.pricingType === 'fixed' && service.price != null) {
      return `$${service.price}`;
    }
    if (service.pricingType === 'hourly' && service.price != null) {
      const base = `$${service.price}${t('services.perHour')}`;
      return service.minHours ? `${base} (min. ${service.minHours}h)` : base;
    }
    return t('services.requestQuote');
  };

  const isQuoteType = service.pricingType === 'quote';

  // ─── Date options (14 days) ───────────────────────────────────────────────

  const dateStr = selectedDate.toISOString().split('T')[0];

  const dateOptions = useMemo(() => {
    const days: { value: string; date: Date; dayLabel: string; dayNum: string; monthLabel: string }[] = [];
    const locale = currentLanguage === 'fr' ? 'fr-FR' : 'en-US';
    const today = new Date();
    for (let i = 1; i <= 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const value = d.toISOString().split('T')[0];
      const dayLabel = i === 1
        ? (currentLanguage === 'fr' ? 'Dem.' : 'Tom.')
        : d.toLocaleDateString(locale, { weekday: 'short' }).replace('.', '');
      const dayNum = String(d.getDate());
      const monthLabel = d.toLocaleDateString(locale, { month: 'short' }).replace('.', '');
      days.push({ value, date: d, dayLabel, dayNum, monthLabel });
    }
    return days;
  }, [currentLanguage]);

  // ─── Time options ─────────────────────────────────────────────────────────

  const allTimeOptions = useMemo(() => generateTimeOptions(7, 20, 30), []);

  const startOptions = useMemo(() => {
    return allTimeOptions;
  }, [allTimeOptions]);

  const endOptions = useMemo(() => {
    if (!startTime) return [];
    const [sH, sM] = startTime.split(':').map(Number);
    const startMinutes = sH * 60 + sM;
    const minHours = service.minHours || 1;
    const minEndMinutes = startMinutes + minHours * 60;
    const maxEndMinutes = 20 * 60; // 20:00

    return allTimeOptions.filter((opt) => {
      const [h, m] = opt.split(':').map(Number);
      const totalMin = h * 60 + m;
      return totalMin >= minEndMinutes && totalMin <= maxEndMinutes;
    });
  }, [startTime, allTimeOptions, service.minHours]);

  // ─── Dynamic pricing ────────────────────────────────────────────────────

  const dynamicPrice = useMemo(() => {
    if (!startTime || !endTime || service.price == null) return null;
    const [sH, sM] = startTime.split(':').map(Number);
    const [eH, eM] = endTime.split(':').map(Number);
    const durationHours = ((eH * 60 + eM) - (sH * 60 + sM)) / 60;
    if (durationHours <= 0) return null;

    if (service.pricingType === 'hourly') {
      return { total: service.price * durationHours, hours: durationHours };
    }
    if (service.pricingType === 'fixed') {
      return { total: service.price, hours: durationHours };
    }
    return null;
  }, [startTime, endTime, service.price, service.pricingType]);

  // ─── Overlap detection (client-side) ─────────────────────────────────────

  const overlapInfo = useMemo(() => {
    if (!startTime || !endTime) return null;

    const [sH, sM] = startTime.split(':').map(Number);
    const [eH, eM] = endTime.split(':').map(Number);
    const newStart = new Date(selectedDate);
    newStart.setHours(sH, sM, 0, 0);
    const newEnd = new Date(selectedDate);
    newEnd.setHours(eH, eM, 0, 0);

    for (const booking of activeBookings) {
      if (booking.serviceId !== service.id) continue;

      const exStart = new Date(booking.scheduledDate);
      const exEnd = booking.endDate ? new Date(booking.endDate) : null;

      if (exEnd) {
        // Both have ranges → check overlap
        if (newStart < exEnd && newEnd > exStart) {
          const fmt = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
          return {
            existingStart: fmt(exStart),
            existingEnd: fmt(exEnd),
            existingDate: exStart.toISOString().split('T')[0],
          };
        }
      } else {
        // Existing has no end → check if start falls within new range
        if (exStart >= newStart && exStart < newEnd) {
          const fmt = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
          return {
            existingStart: fmt(exStart),
            existingEnd: null,
            existingDate: exStart.toISOString().split('T')[0],
          };
        }
      }
    }
    return null;
  }, [startTime, endTime, selectedDate, activeBookings, service.id]);

  const hasOverlap = !!overlapInfo;

  // ─── Handlers ─────────────────────────────────────────────────────────────

  const handleOpenBooking = () => {
    setShowBookingForm(true);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(tomorrow);
    setStartTime('');
    setEndTime('');
    setNotes('');
  };

  const handleConfirmBooking = async () => {
    if (!startTime || !endTime || isBooking) return;
    try {
      const [sH, sM] = startTime.split(':').map(Number);
      const bookingDate = new Date(selectedDate);
      bookingDate.setHours(sH, sM, 0, 0);

      const [eH, eM] = endTime.split(':').map(Number);
      const endDateObj = new Date(selectedDate);
      endDateObj.setHours(eH, eM, 0, 0);

      await bookService({
        serviceId: service.id,
        scheduledDate: bookingDate.toISOString(),
        endDate: endDateObj.toISOString(),
        notes: notes.trim() || undefined,
      });
      showAlert(t('common.success'), t('services.bookingSuccess'));
      navigation.goBack();
    } catch {
      showAlert(t('common.error'), t('services.bookingError'));
    }
  };

  const canConfirm = !!startTime && !!endTime && !isBooking && !hasOverlap;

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
            <TouchableOpacity
              onPress={() => showBookingForm ? setShowBookingForm(false) : navigation.goBack()}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {showBookingForm ? t('services.bookNow') : t('services.serviceDetails')}
            </Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {!showBookingForm ? (
            <>
              {/* Hero Image */}
              <Image source={{ uri: service.image }} style={styles.heroImage} />

              {/* Info Card */}
              <View style={styles.card}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <View style={styles.providerRow}>
                  <Ionicons name="person-circle-outline" size={20} color={colors.primary[500]} />
                  <Text style={styles.providerName}>{service.provider}</Text>
                </View>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={16} color="#F59E0B" />
                  <Text style={styles.ratingText}>{service.rating}</Text>
                  <Text style={styles.reviewCount}>({service.reviewCount} {t('services.reviews')})</Text>
                </View>
              </View>

              {/* Description Card */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{t('services.description')}</Text>
                <Text style={styles.descriptionText}>{service.description}</Text>
              </View>

              {/* Pricing Card */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{t('services.pricing')}</Text>
                <View style={styles.pricingRow}>
                  <Ionicons name="pricetag-outline" size={20} color={colors.secondary[500]} />
                  <Text style={styles.priceText}>{formatPrice()}</Text>
                </View>
              </View>

              {/* Availability Card */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{t('services.availability')}</Text>
                <View style={styles.availabilityRow}>
                  <Ionicons name="time-outline" size={20} color={colors.primary[500]} />
                  <Text style={styles.availabilityText}>{service.availability}</Text>
                </View>
              </View>

              <View style={{ height: 100 }} />
            </>
          ) : (
            <>
              {/* ─── BOOKING FORM ─────────────────────────────────────── */}

              {/* Service summary */}
              <View style={styles.bookingSummaryCard}>
                <View style={styles.bookingSummaryRow}>
                  <Image source={{ uri: service.image }} style={styles.bookingThumb} />
                  <View style={styles.bookingSummaryInfo}>
                    <Text style={styles.bookingSummaryName}>{service.name}</Text>
                    <Text style={styles.bookingSummaryProvider}>{service.provider}</Text>
                    <Text style={styles.bookingSummaryPrice}>{formatPrice()}</Text>
                  </View>
                </View>
              </View>

              {/* Date Selection */}
              <View style={styles.formCard}>
                <View style={styles.formLabel}>
                  <Ionicons name="calendar-outline" size={16} color={colors.primary[500]} />
                  <Text style={styles.formLabelText}>
                    {currentLanguage === 'fr' ? 'Choisir une date' : 'Choose a date'}
                  </Text>
                  <View style={[styles.timeSelectedBadge, { backgroundColor: colors.primary[600] }]}>
                    <Ionicons name="calendar" size={12} color="#FFFFFF" />
                    <Text style={styles.timeSelectedBadgeText}>
                      {selectedDate.toLocaleDateString(currentLanguage === 'fr' ? 'fr-FR' : 'en-US', {
                        day: 'numeric', month: 'short',
                      })}
                    </Text>
                  </View>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.timeChipsScroll}
                  contentContainerStyle={styles.timeChipsContainer}
                >
                  {dateOptions.map((opt) => {
                    const isSelected = dateStr === opt.value;
                    return (
                      <TouchableOpacity
                        key={opt.value}
                        style={[styles.dateChip, isSelected && styles.dateChipSelected]}
                        onPress={() => {
                          setSelectedDate(opt.date);
                          setStartTime('');
                          setEndTime('');
                        }}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.dateChipDay, isSelected && styles.dateChipDaySelected]}>
                          {opt.dayLabel}
                        </Text>
                        <Text style={[styles.dateChipNum, isSelected && styles.dateChipNumSelected]}>
                          {opt.dayNum}
                        </Text>
                        <Text style={[styles.dateChipMonth, isSelected && styles.dateChipMonthSelected]}>
                          {opt.monthLabel}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Start Time */}
              <View style={styles.formCard}>
                <View style={styles.formLabel}>
                  <Ionicons name="play-circle" size={16} color="#16A34A" />
                  <Text style={styles.formLabelText}>
                    {currentLanguage === 'fr' ? 'Heure de début' : 'Start time'}
                  </Text>
                  {startTime ? (
                    <View style={styles.timeSelectedBadge}>
                      <Ionicons name="checkmark-circle" size={12} color="#FFFFFF" />
                      <Text style={styles.timeSelectedBadgeText}>{startTime}</Text>
                    </View>
                  ) : null}
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.timeChipsScroll}
                  contentContainerStyle={styles.timeChipsContainer}
                >
                  {startOptions.map((opt) => {
                    const isSelected = startTime === opt;
                    return (
                      <TouchableOpacity
                        key={opt}
                        style={[styles.timeChip, isSelected && styles.timeChipSelected]}
                        onPress={() => { setStartTime(opt); setEndTime(''); }}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.timeChipText, isSelected && styles.timeChipTextSelected]}>
                          {opt}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* End Time */}
              <View style={[styles.formCard, !startTime && styles.formCardDisabled]}>
                <View style={styles.formLabel}>
                  <Ionicons name="stop-circle" size={16} color="#DC2626" />
                  <Text style={styles.formLabelText}>
                    {currentLanguage === 'fr' ? 'Heure de fin' : 'End time'}
                  </Text>
                  {endTime && startTime ? (
                    <View style={[styles.timeSelectedBadge, styles.timeSelectedBadgeEnd]}>
                      <Ionicons name="checkmark-circle" size={12} color="#FFFFFF" />
                      <Text style={styles.timeSelectedBadgeText}>{startTime} - {endTime}</Text>
                    </View>
                  ) : null}
                </View>
                {startTime ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.timeChipsScroll}
                    contentContainerStyle={styles.timeChipsContainer}
                  >
                    {endOptions.map((opt) => {
                      const isSelected = endTime === opt;
                      const [sH, sM] = startTime.split(':').map(Number);
                      const [eH, eM] = opt.split(':').map(Number);
                      const durationMin = (eH * 60 + eM) - (sH * 60 + sM);
                      const durationLabel = durationMin >= 60
                        ? `${Math.floor(durationMin / 60)}h${durationMin % 60 > 0 ? String(durationMin % 60).padStart(2, '0') : ''}`
                        : `${durationMin}min`;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.timeChip, styles.timeChipEnd, isSelected && styles.timeChipEndSelected]}
                          onPress={() => setEndTime(opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.timeChipText, isSelected && styles.timeChipTextSelected]}>
                            {opt}
                          </Text>
                          <Text style={[styles.timeChipDuration, isSelected && styles.timeChipDurationSelected]}>
                            {durationLabel}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                ) : (
                  <View style={styles.timeChipsEmpty}>
                    <Ionicons name="arrow-up-outline" size={18} color={colors.neutral[300]} />
                    <Text style={styles.timeChipsEmptyText}>
                      {currentLanguage === 'fr'
                        ? "Choisissez d'abord l'heure de début"
                        : 'Choose start time first'}
                    </Text>
                  </View>
                )}
              </View>

              {/* Overlap Feedback */}
              {hasOverlap && (
                <View style={styles.feedbackCard}>
                  <Ionicons name="alert-circle" size={22} color="#DC2626" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.feedbackTitle}>
                      {currentLanguage === 'fr'
                        ? 'Créneau déjà réservé'
                        : 'Time slot already booked'}
                    </Text>
                    <Text style={styles.feedbackReason}>
                      {currentLanguage === 'fr'
                        ? `Vous avez déjà une réservation pour ce service le ${new Date(overlapInfo!.existingDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} de ${overlapInfo!.existingStart}${overlapInfo!.existingEnd ? ` à ${overlapInfo!.existingEnd}` : ''}`
                        : `You already have a booking for this service on ${new Date(overlapInfo!.existingDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })} from ${overlapInfo!.existingStart}${overlapInfo!.existingEnd ? ` to ${overlapInfo!.existingEnd}` : ''}`}
                    </Text>
                  </View>
                </View>
              )}

              {/* Dynamic Price Card */}
              {dynamicPrice && !hasOverlap && (
                <View style={styles.priceCard}>
                  <View style={styles.priceCardHeader}>
                    <Ionicons name="calculator-outline" size={20} color={colors.primary[500]} />
                    <Text style={styles.priceCardTitle}>
                      {currentLanguage === 'fr' ? 'Estimation du prix' : 'Price estimate'}
                    </Text>
                  </View>
                  <View style={styles.priceCardBody}>
                    {service.pricingType === 'hourly' ? (
                      <>
                        <View style={styles.priceCardRow}>
                          <Text style={styles.priceCardLabel}>
                            {currentLanguage === 'fr' ? 'Tarif horaire' : 'Hourly rate'}
                          </Text>
                          <Text style={styles.priceCardValue}>${service.price}{t('services.perHour')}</Text>
                        </View>
                        <View style={styles.priceCardRow}>
                          <Text style={styles.priceCardLabel}>
                            {currentLanguage === 'fr' ? 'Durée' : 'Duration'}
                          </Text>
                          <Text style={styles.priceCardValue}>
                            {dynamicPrice.hours >= 1
                              ? `${Math.floor(dynamicPrice.hours)}h${dynamicPrice.hours % 1 > 0 ? String(Math.round((dynamicPrice.hours % 1) * 60)).padStart(2, '0') : ''}`
                              : `${Math.round(dynamicPrice.hours * 60)}min`}
                          </Text>
                        </View>
                        <View style={styles.priceCardDivider} />
                        <View style={styles.priceCardRow}>
                          <Text style={styles.priceCardTotalLabel}>Total</Text>
                          <Text style={styles.priceCardTotalValue}>${dynamicPrice.total.toFixed(2)}</Text>
                        </View>
                      </>
                    ) : (
                      <View style={styles.priceCardRow}>
                        <Text style={styles.priceCardTotalLabel}>
                          {currentLanguage === 'fr' ? 'Prix fixe' : 'Fixed price'}
                        </Text>
                        <Text style={styles.priceCardTotalValue}>${dynamicPrice.total.toFixed(2)}</Text>
                      </View>
                    )}
                  </View>
                </View>
              )}

              {/* Notes */}
              <View style={styles.formCard}>
                <View style={styles.formLabel}>
                  <Ionicons name="chatbubble-ellipses-outline" size={16} color={colors.primary[500]} />
                  <Text style={styles.formLabelText}>
                    {currentLanguage === 'fr' ? 'Notes (optionnel)' : 'Notes (optional)'}
                  </Text>
                </View>
                <TextInput
                  style={styles.notesInput}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder={currentLanguage === 'fr' ? 'Instructions particulières...' : 'Special instructions...'}
                  placeholderTextColor={colors.neutral[400]}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              {/* Confirm Button */}
              <TouchableOpacity
                style={[styles.confirmBtn, !canConfirm && styles.confirmBtnDisabled]}
                onPress={handleConfirmBooking}
                activeOpacity={0.8}
                disabled={!canConfirm}
              >
                <LinearGradient
                  colors={canConfirm ? ['#1B3A5C', '#2C5C8A'] : ['#94A3B8', '#94A3B8']}
                  style={styles.confirmGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  {isBooking ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle-outline" size={22} color="#FFFFFF" />
                      <Text style={styles.confirmBtnText}>
                        {currentLanguage === 'fr' ? 'Confirmer la réservation' : 'Confirm booking'}
                      </Text>
                      {startTime && endTime && (
                        <View style={styles.durationBadge}>
                          <Text style={styles.durationBadgeText}>{startTime} - {endTime}</Text>
                        </View>
                      )}
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <View style={{ height: spacing.xl }} />
            </>
          )}
        </ScrollView>

        {/* Bottom Button (details view only) */}
        {!showBookingForm && (
          <View style={styles.bottomBar}>
            <TouchableOpacity
              style={styles.bookButton}
              onPress={isQuoteType ? () => showAlert(t('common.info'), t('services.bookingComingSoon')) : handleOpenBooking}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isQuoteType ? 'chatbubble-ellipses-outline' : 'calendar-outline'}
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.bookButtonText}>
                {isQuoteType ? t('services.requestQuote') : t('services.bookNow')}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

// ─── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1B3A5C' },
  container: { flex: 1, backgroundColor: colors.gray[50] },

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.gray[50],
    gap: spacing.md,
  },
  errorText: {
    fontSize: typography.fontSize.lg,
    color: colors.text.secondary,
    marginTop: spacing.sm,
  },
  backBtnAlt: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: 12,
  },
  backBtnAltText: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeight.semibold,
  },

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

  // Hero
  heroImage: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    resizeMode: 'cover',
    marginBottom: spacing.md,
  },

  // Card
  card: {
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
  cardTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },

  // Service Info
  serviceName: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  providerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.sm,
  },
  providerName: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ratingText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  reviewCount: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[400],
  },

  // Description
  descriptionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 22,
  },

  // Pricing
  pricingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  priceText: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.secondary[500],
  },

  // Availability
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  availabilityText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },

  // ─── Booking Form ──────────────────────────────────────────────────────────

  bookingSummaryCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  bookingSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookingThumb: {
    width: 64,
    height: 64,
    borderRadius: 12,
    resizeMode: 'cover',
    marginRight: spacing.md,
  },
  bookingSummaryInfo: {
    flex: 1,
  },
  bookingSummaryName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: 2,
  },
  bookingSummaryProvider: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  bookingSummaryPrice: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary[500],
  },

  // Form cards (matching BookingsScreen)
  formCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  formCardDisabled: { opacity: 0.5 },

  // Feedback card (overlap warning)
  feedbackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  feedbackTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: '#DC2626',
  },
  feedbackReason: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[500],
    marginTop: 2,
  },

  formLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  formLabelText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },

  // Time chips (matching BookingsScreen exactly)
  timeChipsScroll: { marginTop: 4 },
  timeChipsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  timeChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.gray[50],
    borderWidth: 1.5,
    borderColor: colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 64,
  },
  timeChipSelected: {
    backgroundColor: '#1B3A5C',
    borderColor: '#1B3A5C',
    shadowColor: '#1B3A5C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  timeChipEnd: {
    backgroundColor: colors.gray[50],
    borderColor: '#FECACA',
  },
  timeChipEndSelected: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  timeChipText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary[700],
  },
  timeChipTextSelected: { color: '#FFFFFF' },
  timeChipDuration: {
    fontSize: 9,
    fontWeight: typography.fontWeight.medium,
    color: colors.neutral[400],
    marginTop: 2,
  },
  timeChipDurationSelected: { color: 'rgba(255,255,255,0.7)' },
  timeChipsEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: colors.gray[50],
    borderRadius: 10,
  },
  timeChipsEmptyText: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[400],
  },

  // Selected badges
  timeSelectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 'auto',
    backgroundColor: '#16A34A',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  timeSelectedBadgeEnd: { backgroundColor: '#DC2626' },
  timeSelectedBadgeText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },

  // Date chips
  dateChip: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 58,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.gray[50],
    borderWidth: 1.5,
    borderColor: colors.neutral[200],
  },
  dateChipSelected: {
    backgroundColor: colors.primary[600],
    borderColor: colors.primary[600],
    shadowColor: colors.primary[600],
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  dateChipDay: {
    fontSize: 10,
    fontWeight: typography.fontWeight.semibold,
    color: colors.neutral[400],
    textTransform: 'capitalize',
  },
  dateChipDaySelected: { color: 'rgba(255,255,255,0.7)' },
  dateChipNum: {
    fontSize: 20,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginVertical: 2,
  },
  dateChipNumSelected: { color: '#FFFFFF' },
  dateChipMonth: {
    fontSize: 10,
    fontWeight: typography.fontWeight.medium,
    color: colors.neutral[400],
    textTransform: 'capitalize',
  },
  dateChipMonthSelected: { color: 'rgba(255,255,255,0.7)' },

  // Notes
  notesInput: {
    backgroundColor: colors.gray[50],
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.primary[100],
    padding: spacing.md,
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    minHeight: 80,
  },

  // Dynamic Price Card
  priceCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  priceCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  priceCardTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  priceCardBody: {},
  priceCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  priceCardLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  priceCardValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  priceCardDivider: {
    height: 1,
    backgroundColor: colors.neutral[200],
    marginVertical: 8,
  },
  priceCardTotalLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  priceCardTotalValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: '#16A34A',
  },

  // Confirm button (matching BookingsScreen)
  confirmBtn: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: spacing.xs,
    shadowColor: '#1B3A5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  confirmBtnDisabled: { opacity: 0.5, shadowOpacity: 0 },
  confirmGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  confirmBtnText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  durationBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingVertical: 2,
    paddingHorizontal: 10,
  },
  durationBadgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },

  // Bottom Bar (details view)
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary[500],
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: colors.primary[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  bookButtonText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
});
