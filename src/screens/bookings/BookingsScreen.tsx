import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useBookings, useTranslation } from '@/hooks';
import { Amenity, AvailabilityResult } from '@/types/booking.types';


function generateTimeOptions(openTime: string, closeTime: string, step = 30): string[] {
  const [openH, openM] = openTime.split(':').map(Number);
  const [closeH, closeM] = closeTime.split(':').map(Number);
  const options: string[] = [];
  let h = openH, m = openM || 0;
  const closeMinutes = closeH * 60 + (closeM || 0);
  while (h * 60 + m <= closeMinutes) {
    options.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    m += step;
    if (m >= 60) { h += 1; m = 0; }
  }
  return options;
}

export const BookingsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { t, currentLanguage } = useTranslation();
  const { amenities, upcomingBookings, pastBookings, cancelBooking, createBooking, checkAvailability } = useBookings();

  const [activeTab, setActiveTab] = useState<'book' | 'my-bookings'>('book');
  const [bookingsSubTab, setBookingsSubTab] = useState<'upcoming' | 'past'>('upcoming');

  // Form state
  const [selectedAmenity, setSelectedAmenity] = useState<Amenity | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [participants, setParticipants] = useState(1);
  const [availabilityResult, setAvailabilityResult] = useState<AvailabilityResult | null>(null);
  const [rulesExpanded, setRulesExpanded] = useState(false);


  const scrollRef = useRef<ScrollView>(null);

  // Pre-select from nav params
  const preselectedId = (route.params as any)?.preselectedAmenityId;
  useEffect(() => {
    if (preselectedId) {
      const amenity = amenities.find((a) => a.id === preselectedId);
      if (amenity) setSelectedAmenity(amenity);
    }
  }, [preselectedId]);

  // Reset form when amenity changes
  useEffect(() => {
    setSelectedDate(new Date());
    setStartTime('');
    setEndTime('');
    setParticipants(1);
    setAvailabilityResult(null);
    setRulesExpanded(false);
  }, [selectedAmenity?.id]);

  const dateStr = selectedDate.toISOString().split('T')[0];

  useEffect(() => {
    setStartTime('');
    setEndTime('');
    setAvailabilityResult(null);
  }, [dateStr]);

  // Auto-check availability (async — calls API for server-side conflict detection)
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  useEffect(() => {
    if (selectedAmenity && startTime && endTime) {
      let cancelled = false;
      setCheckingAvailability(true);
      checkAvailability(selectedAmenity.id, dateStr, startTime, endTime, participants)
        .then((result) => { if (!cancelled) setAvailabilityResult(result); })
        .catch(() => { if (!cancelled) setAvailabilityResult(null); })
        .finally(() => { if (!cancelled) setCheckingAvailability(false); });
      return () => { cancelled = true; };
    } else {
      setAvailabilityResult(null);
      setCheckingAvailability(false);
    }
  }, [selectedAmenity?.id, dateStr, startTime, endTime, participants, checkAvailability]);
  const isFormComplete = !!selectedAmenity && !!startTime && !!endTime;
  const canConfirm = isFormComplete && availabilityResult?.available === true;
  const canJoinWaitlist = isFormComplete && availabilityResult?.waitlistAvailable === true;

  const startOptions = useMemo(() => {
    if (!selectedAmenity) return [];
    const all = generateTimeOptions(selectedAmenity.openTime, selectedAmenity.closeTime);
    // If selected date is today, only allow H+1 and later
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    if (dateStr === today) {
      const minHour = now.getHours() + 1;
      const minTime = `${String(minHour).padStart(2, '0')}:00`;
      return all.filter((t) => t >= minTime);
    }
    return all;
  }, [selectedAmenity, dateStr]);

  const endOptions = useMemo(() => {
    if (!selectedAmenity || !startTime) return [];
    const all = generateTimeOptions(selectedAmenity.openTime, selectedAmenity.closeTime);
    const [sH, sM] = startTime.split(':').map(Number);
    const startMinutes = sH * 60 + (sM || 0);
    const minDuration = (selectedAmenity.minBookingHours || 1) * 60;
    const maxDuration = (selectedAmenity.maxBookingHours || 8) * 60;
    return all.filter((t) => {
      const [eH, eM] = t.split(':').map(Number);
      const endMinutes = eH * 60 + (eM || 0);
      const duration = endMinutes - startMinutes;
      return duration >= minDuration && duration <= maxDuration;
    });
  }, [selectedAmenity, startTime]);

  const dateOptions = useMemo(() => {
    const days: { value: string; dayLabel: string; dayNum: string; monthLabel: string }[] = [];
    const locale = currentLanguage === 'fr' ? 'fr-FR' : 'en-US';
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const value = d.toISOString().split('T')[0];
      const dayLabel = i === 0
        ? (currentLanguage === 'fr' ? "Auj." : 'Today')
        : i === 1
          ? (currentLanguage === 'fr' ? 'Dem.' : 'Tom.')
          : d.toLocaleDateString(locale, { weekday: 'short' }).replace('.', '');
      const dayNum = String(d.getDate());
      const monthLabel = d.toLocaleDateString(locale, { month: 'short' }).replace('.', '');
      days.push({ value, dayLabel, dayNum, monthLabel });
    }
    return days;
  }, [currentLanguage]);

  const handleSelectAmenity = (amenity: Amenity) => {
    setSelectedAmenity(amenity);
  };

  const handleBackToGrid = () => {
    setSelectedAmenity(null);
  };



  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (!selectedAmenity || !startTime || !endTime || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const [sH] = startTime.split(':').map(Number);
      const [eH] = endTime.split(':').map(Number);
      const booking = await createBooking({
        amenityId: selectedAmenity.id,
        date: dateStr,
        startTime,
        endTime,
        duration: eH - sH,
        participants,
      });

      const formattedDate = selectedDate.toLocaleDateString(currentLanguage === 'fr' ? 'fr-FR' : 'en-US', {
        day: 'numeric', month: 'long',
      });

      if (booking.status === 'waitlisted') {
        const posMsg = booking.queuePosition && booking.queuePosition > 1
          ? t('bookings.waitlistConfirmedMsgWithPosition', { amenity: selectedAmenity.name, position: booking.queuePosition })
          : t('bookings.waitlistConfirmedMsg', { amenity: selectedAmenity.name });
        showAlert(
          t('bookings.waitlistConfirmed'),
          posMsg,
          [{ text: t('common.ok'), onPress: () => { setSelectedAmenity(null); setActiveTab('my-bookings'); } }]
        );
      } else {
        showAlert(
          t('bookings.bookingConfirmed'),
          t('bookings.bookingConfirmedMsg', { amenity: selectedAmenity.name, date: formattedDate, time: startTime }),
          [{ text: t('common.ok'), onPress: () => { setSelectedAmenity(null); setActiveTab('my-bookings'); } }]
        );
      }
    } catch (error: any) {
      const raw = error?.message;
      const msg = typeof raw === 'string' ? raw : (raw?.message || t('common.unknownError'));
      // Update availability badge to reflect the server-side conflict
      setAvailabilityResult({ available: false, reason: String(msg) });
      showAlert(t('common.error'), String(msg));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelBooking = (bookingId: string) => {
    showAlert(
      t('bookings.cancelBooking'),
      t('bookings.cancelBookingMsg'),
      [
        { text: t('common.no'), style: 'cancel' },
        {
          text: t('common.confirm'),
          style: 'destructive',
          onPress: () => {
            cancelBooking(bookingId);
            showAlert(t('common.success'), t('bookings.bookingCancelled'));
          },
        },
      ]
    );
  };

  /** Check if a booking's start time has passed (expired PENDING) */
  const isBookingExpired = (booking: { date: string; startTime: string; status: string }) => {
    if (booking.status !== 'waitlisted') return false;
    const startDateTime = new Date(`${booking.date}T${booking.startTime}:00`);
    return startDateTime < new Date();
  };

  const getStatusConfig = (status: string, expired = false) => {
    if (expired) return { label: t('bookings.expired'), color: '#DC2626', bg: '#FEF2F2' };
    switch (status) {
      case 'upcoming': return { label: t('bookings.upcoming'), color: colors.primary[600], bg: colors.primary[50] };
      case 'waitlisted': return { label: t('bookings.waitlisted'), color: '#F59E0B', bg: '#FEF3C7' };
      case 'completed': return { label: t('bookings.completed'), color: colors.success[600], bg: colors.success[50] };
      case 'cancelled': return { label: t('bookings.cancelled'), color: colors.neutral[500], bg: colors.neutral[100] };
      default: return { label: status, color: colors.neutral[500], bg: colors.neutral[100] };
    }
  };

  const formatBookingDate = (ds: string) => {
    const date = new Date(ds);
    const today = new Date();
    const tomorrow = new Date(Date.now() + 86400000);
    if (date.toDateString() === today.toDateString()) return currentLanguage === 'fr' ? "Aujourd'hui" : 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return currentLanguage === 'fr' ? 'Demain' : 'Tomorrow';
    return date.toLocaleDateString(currentLanguage === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'short' });
  };

  // ─── RENDER ─────────────────────────────────────────────────────────────────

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
            {/* Back button when form is open */}
            {selectedAmenity && activeTab === 'book' ? (
              <TouchableOpacity onPress={handleBackToGrid} style={styles.headerBackBtn}>
                <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
              </TouchableOpacity>
            ) : (
              <View style={styles.headerTitleLeft}>
                <Ionicons name="calendar-outline" size={24} color="#FFFFFF" />
              </View>
            )}

            <Text style={styles.headerTitle}>
              {selectedAmenity && activeTab === 'book' ? selectedAmenity.name : t('bookings.title')}
            </Text>

            <TouchableOpacity
              style={styles.tabToggleBtn}
              onPress={() => { setActiveTab(activeTab === 'book' ? 'my-bookings' : 'book'); setSelectedAmenity(null); }}
            >
              <Ionicons
                name={activeTab === 'book' ? 'list-outline' : 'add-circle-outline'}
                size={14}
                color="#FFFFFF"
              />
              <Text style={styles.tabToggleBtnText}>
                {activeTab === 'book' ? t('bookings.myBookings') : t('bookings.bookNow')}
              </Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView ref={scrollRef} style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* ══════════ BOOK TAB ══════════ */}
          {activeTab === 'book' && !selectedAmenity && (
            <>
              {/* ── AMENITY GRID (full screen) ── */}
              <Text style={styles.gridSubtitle}>{t('bookings.selectAmenity')}</Text>
              <View style={styles.grid}>
                {amenities.map((amenity) => {
                  const hasSpots = amenity.availableSpots > 0;
                  return (
                    <TouchableOpacity
                      key={amenity.id}
                      style={styles.gridCard}
                      onPress={() => handleSelectAmenity(amenity)}
                      activeOpacity={0.85}
                    >
                      <Image source={{ uri: amenity.image }} style={styles.gridImage} />
                      <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.75)']}
                        style={styles.gridOverlay}
                      >
                        <View style={styles.gridBottom}>
                          <View style={styles.gridNameRow}>
                            <Ionicons name={amenity.icon as any} size={16} color="#FFFFFF" />
                            <Text style={styles.gridName}>{amenity.name}</Text>
                          </View>
                          <View style={styles.gridMeta}>
                            <View style={[styles.gridDot, { backgroundColor: hasSpots ? '#4ADE80' : '#F87171' }]} />
                            <Text style={styles.gridMetaText}>
                              {hasSpots
                                ? `${amenity.availableSpots}/${amenity.capacity}`
                                : t('bookings.noSpots')}
                            </Text>
                            <Text style={styles.gridHours}>{amenity.openTime}-{amenity.closeTime}</Text>
                          </View>
                          {amenity.pricing && (
                            <View style={styles.gridPriceBadge}>
                              <Text style={styles.gridPriceText}>{amenity.pricing}</Text>
                            </View>
                          )}
                        </View>
                      </LinearGradient>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* ══════════ BOOKING FORM (shown after amenity click) ══════════ */}
          {activeTab === 'book' && selectedAmenity && (
            <>
              {/* Amenity hero */}
              <View style={styles.heroCard}>
                <Image source={{ uri: selectedAmenity.image }} style={styles.heroImage} />
                <View style={styles.heroInfo}>
                  <Text style={styles.heroDesc} numberOfLines={2}>{selectedAmenity.description}</Text>
                  <View style={styles.heroMetaRow}>
                    <View style={styles.heroPill}>
                      <Ionicons name="time-outline" size={12} color={colors.primary[600]} />
                      <Text style={styles.heroPillText}>{selectedAmenity.openTime} - {selectedAmenity.closeTime}</Text>
                    </View>
                    <View style={styles.heroPill}>
                      <Ionicons name="people-outline" size={12} color={colors.primary[600]} />
                      <Text style={styles.heroPillText}>{selectedAmenity.availableSpots}/{selectedAmenity.capacity}</Text>
                    </View>
                    {selectedAmenity.pricing && (
                      <View style={[styles.heroPill, styles.heroPillPrice]}>
                        <Text style={styles.heroPillPriceText}>{selectedAmenity.pricing}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>

              {/* Date Picker */}
              <View style={styles.formCard}>
                <View style={styles.formLabel}>
                  <Ionicons name="calendar-outline" size={16} color={colors.primary[500]} />
                  <Text style={styles.formLabelText}>{t('bookings.selectDate')}</Text>
                  <View style={[styles.timeSelectedBadge, { backgroundColor: colors.primary[600] }]}>
                    <Ionicons name="calendar" size={12} color="#FFFFFF" />
                    <Text style={styles.timeSelectedBadgeText}>
                      {selectedDate.toLocaleDateString(currentLanguage === 'fr' ? 'fr-FR' : 'en-US', {
                        day: 'numeric', month: 'short',
                      })}
                    </Text>
                  </View>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timeChipsScroll} contentContainerStyle={styles.timeChipsContainer}>
                  {dateOptions.map((option) => {
                    const isSelected = dateStr === option.value;
                    return (
                      <TouchableOpacity
                        key={option.value}
                        style={[styles.dateChip, isSelected && styles.dateChipSelected]}
                        onPress={() => setSelectedDate(new Date(option.value + 'T12:00:00'))}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.dateChipDay, isSelected && styles.dateChipDaySelected]}>{option.dayLabel}</Text>
                        <Text style={[styles.dateChipNum, isSelected && styles.dateChipNumSelected]}>{option.dayNum}</Text>
                        <Text style={[styles.dateChipMonth, isSelected && styles.dateChipMonthSelected]}>{option.monthLabel}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Start Time */}
              <View style={styles.formCard}>
                <View style={styles.formLabel}>
                  <Ionicons name="play-circle" size={16} color="#16A34A" />
                  <Text style={styles.formLabelText}>{t('bookings.startTime')}</Text>
                  {startTime ? (
                    <View style={styles.timeSelectedBadge}>
                      <Ionicons name="checkmark-circle" size={12} color="#FFFFFF" />
                      <Text style={styles.timeSelectedBadgeText}>{startTime}</Text>
                    </View>
                  ) : null}
                </View>
                {startOptions.length > 0 ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timeChipsScroll} contentContainerStyle={styles.timeChipsContainer}>
                    {startOptions.map((opt) => {
                      const isSelected = startTime === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.timeChip, isSelected && styles.timeChipSelected]}
                          onPress={() => { setStartTime(opt); setEndTime(''); }}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.timeChipText, isSelected && styles.timeChipTextSelected]}>{opt}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                ) : (
                  <View style={styles.timeChipsEmpty}>
                    <Ionicons name="time-outline" size={18} color={colors.neutral[300]} />
                    <Text style={styles.timeChipsEmptyText}>Aucun créneau disponible pour cette date</Text>
                  </View>
                )}
              </View>

              {/* End Time */}
              <View style={[styles.formCard, !startTime && styles.formCardDisabled]}>
                <View style={styles.formLabel}>
                  <Ionicons name="stop-circle" size={16} color="#DC2626" />
                  <Text style={styles.formLabelText}>{t('bookings.endTime')}</Text>
                  {endTime && startTime ? (
                    <View style={[styles.timeSelectedBadge, styles.timeSelectedBadgeEnd]}>
                      <Ionicons name="checkmark-circle" size={12} color="#FFFFFF" />
                      <Text style={styles.timeSelectedBadgeText}>{startTime} - {endTime}</Text>
                    </View>
                  ) : null}
                </View>
                {startTime ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timeChipsScroll} contentContainerStyle={styles.timeChipsContainer}>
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
                          <Text style={[styles.timeChipText, isSelected && styles.timeChipTextSelected]}>{opt}</Text>
                          <Text style={[styles.timeChipDuration, isSelected && styles.timeChipDurationSelected]}>{durationLabel}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                ) : (
                  <View style={styles.timeChipsEmpty}>
                    <Ionicons name="arrow-up-outline" size={18} color={colors.neutral[300]} />
                    <Text style={styles.timeChipsEmptyText}>Choisissez d'abord l'heure de début</Text>
                  </View>
                )}
              </View>

              {/* Participants */}
              {selectedAmenity.capacity > 1 && (
                <View style={styles.formCard}>
                  <View style={styles.formLabel}>
                    <Ionicons name="people-outline" size={16} color={colors.primary[500]} />
                    <Text style={styles.formLabelText}>{t('bookings.participants')}</Text>
                    <Text style={styles.formHint}>{t('bookings.participantsHint', { max: selectedAmenity.capacity })}</Text>
                  </View>
                  <View style={styles.stepperRow}>
                    <TouchableOpacity
                      style={[styles.stepperBtn, participants <= 1 && styles.stepperBtnDisabled]}
                      onPress={() => setParticipants(Math.max(1, participants - 1))}
                      disabled={participants <= 1}
                    >
                      <Ionicons name="remove" size={20} color={participants <= 1 ? colors.neutral[300] : colors.primary[500]} />
                    </TouchableOpacity>
                    <View style={styles.stepperValue}>
                      <Text style={styles.stepperValueText}>{participants}</Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.stepperBtn, participants >= selectedAmenity.capacity && styles.stepperBtnDisabled]}
                      onPress={() => setParticipants(Math.min(selectedAmenity.capacity, participants + 1))}
                      disabled={participants >= selectedAmenity.capacity}
                    >
                      <Ionicons name="add" size={20} color={participants >= selectedAmenity.capacity ? colors.neutral[300] : colors.primary[500]} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Availability Feedback */}
              {checkingAvailability && isFormComplete && (
                <View style={[styles.feedbackCard, styles.feedbackChecking]}>
                  <Ionicons name="hourglass-outline" size={22} color="#6B7280" />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.feedbackTitle, { color: '#6B7280' }]}>
                      Vérification de la disponibilité...
                    </Text>
                  </View>
                </View>
              )}
              {availabilityResult && !checkingAvailability && (
                <View style={[
                  styles.feedbackCard,
                  availabilityResult.available
                    ? styles.feedbackOk
                    : availabilityResult.occupied
                      ? styles.feedbackOccupied
                      : availabilityResult.waitlistAvailable
                        ? styles.feedbackWait
                        : styles.feedbackNo,
                ]}>
                  <Ionicons
                    name={
                      availabilityResult.available
                        ? 'checkmark-circle'
                        : availabilityResult.occupied
                          ? 'alert-circle'
                          : availabilityResult.waitlistAvailable
                            ? 'time'
                            : 'close-circle'
                    }
                    size={22}
                    color={
                      availabilityResult.available
                        ? '#16A34A'
                        : availabilityResult.occupied
                          ? '#EA580C'
                          : availabilityResult.waitlistAvailable
                            ? '#D97706'
                            : '#DC2626'
                    }
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[
                      styles.feedbackTitle,
                      { color: availabilityResult.available
                          ? '#16A34A'
                          : availabilityResult.occupied
                            ? '#EA580C'
                            : availabilityResult.waitlistAvailable
                              ? '#D97706'
                              : '#DC2626'
                      },
                    ]}>
                      {availabilityResult.available
                        ? t('bookings.slotAvailable')
                        : availabilityResult.occupied
                          ? t('bookings.slotOccupied')
                          : availabilityResult.waitlistAvailable
                            ? t('bookings.waitlistOption')
                            : t('bookings.slotUnavailable')}
                    </Text>
                    {availabilityResult.reason && !availabilityResult.available && (
                      <Text style={styles.feedbackReason}>{availabilityResult.reason}</Text>
                    )}
                  </View>
                </View>
              )}

              {/* Rules */}
              {selectedAmenity.rules.length > 0 && (
                <View style={styles.formCard}>
                  <TouchableOpacity style={styles.rulesToggle} onPress={() => setRulesExpanded(!rulesExpanded)} activeOpacity={0.7}>
                    <View style={styles.formLabel}>
                      <Ionicons name="shield-checkmark-outline" size={16} color={colors.primary[500]} />
                      <Text style={styles.formLabelText}>{t('bookings.rulesTitle')}</Text>
                    </View>
                    <Ionicons name={rulesExpanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.neutral[400]} />
                  </TouchableOpacity>
                  {rulesExpanded && (
                    <View style={styles.rulesList}>
                      {selectedAmenity.rules.map((rule, i) => (
                        <View key={i} style={styles.ruleItem}>
                          <View style={styles.ruleDot} />
                          <Text style={styles.ruleText}>{rule}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}

              {/* Confirm */}
              <TouchableOpacity
                style={[styles.confirmBtn, (!(canConfirm || canJoinWaitlist) || isSubmitting || checkingAvailability) && styles.confirmBtnDisabled]}
                onPress={handleConfirm}
                activeOpacity={0.8}
                disabled={!(canConfirm || canJoinWaitlist) || isSubmitting || checkingAvailability}
              >
                <LinearGradient
                  colors={canConfirm ? ['#1B3A5C', '#2C5C8A'] : canJoinWaitlist ? ['#D97706', '#F59E0B'] : ['#94A3B8', '#94A3B8']}
                  style={styles.confirmGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Ionicons name={isSubmitting ? 'hourglass-outline' : canJoinWaitlist && !canConfirm ? 'time-outline' : 'checkmark-circle-outline'} size={22} color="#FFFFFF" />
                  <Text style={styles.confirmBtnText}>
                    {isSubmitting ? 'Envoi en cours...' : canJoinWaitlist && !canConfirm ? t('bookings.joinWaitlist') : t('bookings.confirmBooking')}
                  </Text>
                  {startTime && endTime && !isSubmitting && (
                    <View style={styles.durationBadge}>
                      <Text style={styles.durationBadgeText}>{startTime} - {endTime}</Text>
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </>
          )}

          {/* ══════════ MY BOOKINGS TAB ══════════ */}
          {activeTab === 'my-bookings' && (
            <>
              <View style={styles.subTabs}>
                <TouchableOpacity
                  style={[styles.subTab, bookingsSubTab === 'upcoming' && styles.subTabActive]}
                  onPress={() => setBookingsSubTab('upcoming')}
                >
                  <Text style={[styles.subTabText, bookingsSubTab === 'upcoming' && styles.subTabTextActive]}>
                    {t('bookings.upcoming')} ({upcomingBookings.length})
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.subTab, bookingsSubTab === 'past' && styles.subTabActive]}
                  onPress={() => setBookingsSubTab('past')}
                >
                  <Text style={[styles.subTabText, bookingsSubTab === 'past' && styles.subTabTextActive]}>
                    {t('bookings.past')} ({pastBookings.length})
                  </Text>
                </TouchableOpacity>
              </View>

              {bookingsSubTab === 'upcoming' && (
                upcomingBookings.length > 0 ? (
                  upcomingBookings.map((booking) => {
                    const expired = isBookingExpired(booking);
                    const sc = getStatusConfig(booking.status, expired);
                    return (
                      <View key={booking.id} style={[styles.bookingCard, expired && styles.bookingCardExpired]}>
                        <View style={styles.bookingTop}>
                          <Image source={{ uri: booking.amenityImage }} style={[styles.bookingImage, expired && { opacity: 0.5 }]} />
                          <View style={styles.bookingInfo}>
                            <Text style={styles.bookingName}>{booking.amenityName}</Text>
                            <Text style={styles.bookingDate}>{formatBookingDate(booking.date)} | {booking.startTime} - {booking.endTime}</Text>
                          </View>
                          <View style={[styles.statusPill, { backgroundColor: sc.bg }]}>
                            <Text style={[styles.statusPillText, { color: sc.color }]}>{sc.label}</Text>
                          </View>
                        </View>
                        {expired && (
                          <View style={styles.expiredBanner}>
                            <Ionicons name="alert-circle" size={14} color="#DC2626" />
                            <Text style={styles.expiredBannerText}>{t('bookings.expiredHint')}</Text>
                          </View>
                        )}
                        {!expired && booking.status === 'waitlisted' && booking.queuePosition && booking.queuePosition > 0 && (
                          <View style={styles.queueRow}>
                            <View style={styles.queueBadge}>
                              <Ionicons name="people-outline" size={12} color="#D97706" />
                              <Text style={styles.queueBadgeText}>Position #{booking.queuePosition}</Text>
                            </View>
                          </View>
                        )}
                        {(booking.status === 'upcoming' || booking.status === 'waitlisted') && (
                          <TouchableOpacity style={styles.cancelBtn} onPress={() => handleCancelBooking(booking.id)}>
                            <Ionicons name="close-circle-outline" size={16} color={colors.error[500]} />
                            <Text style={styles.cancelBtnText}>{t('bookings.cancelBooking')}</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    );
                  })
                ) : (
                  <View style={styles.emptyState}>
                    <Ionicons name="calendar-outline" size={48} color={colors.neutral[300]} />
                    <Text style={styles.emptyText}>{t('bookings.noUpcoming')}</Text>
                  </View>
                )
              )}

              {bookingsSubTab === 'past' && (
                pastBookings.length > 0 ? (
                  pastBookings.map((booking) => {
                    const sc = getStatusConfig(booking.status);
                    return (
                      <View key={booking.id} style={[styles.bookingCard, { opacity: 0.7 }]}>
                        <View style={styles.bookingTop}>
                          <Image source={{ uri: booking.amenityImage }} style={styles.bookingImage} />
                          <View style={styles.bookingInfo}>
                            <Text style={styles.bookingName}>{booking.amenityName}</Text>
                            <Text style={styles.bookingDate}>
                              {new Date(booking.date).toLocaleDateString(currentLanguage === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })} | {booking.startTime} - {booking.endTime}
                            </Text>
                          </View>
                          <View style={[styles.statusPill, { backgroundColor: sc.bg }]}>
                            <Text style={[styles.statusPillText, { color: sc.color }]}>{sc.label}</Text>
                          </View>
                        </View>
                      </View>
                    );
                  })
                ) : (
                  <View style={styles.emptyState}>
                    <Ionicons name="time-outline" size={48} color={colors.neutral[300]} />
                    <Text style={styles.emptyText}>{t('bookings.noPast')}</Text>
                  </View>
                )
              )}
            </>
          )}

          <View style={{ height: spacing.xl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1B3A5C' },
  container: { flex: 1, backgroundColor: colors.gray[50] },

  // Header
  gradientHeader: {
    paddingTop: 16, paddingBottom: 20, paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerTitleLeft: { width: 32, alignItems: 'center' },
  headerBackBtn: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    flex: 1, fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold, color: '#FFFFFF',
  },
  tabToggleBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  tabToggleBtnText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },

  scrollView: { flex: 1 },
  content: { padding: spacing.md },

  // ─── Amenity Grid ───
  gridSubtitle: {
    fontSize: typography.fontSize.sm, color: colors.text.secondary, marginBottom: spacing.sm,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridCard: {
    width: '48.5%' as any, flexBasis: '48.5%' as any, flexGrow: 0,
    height: 180, borderRadius: 16, overflow: 'hidden',
    backgroundColor: colors.neutral[200],
  },
  gridImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  gridOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 10, paddingBottom: 10, paddingTop: 40,
  },
  gridBottom: {},
  gridNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  gridName: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
  gridMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  gridDot: { width: 7, height: 7, borderRadius: 4 },
  gridMetaText: { fontSize: 10, color: 'rgba(255,255,255,0.85)', fontWeight: typography.fontWeight.medium },
  gridHours: { fontSize: 10, color: 'rgba(255,255,255,0.6)' },
  gridPriceBadge: {
    alignSelf: 'flex-start', marginTop: 4,
    backgroundColor: 'rgba(232,121,43,0.9)', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2,
  },
  gridPriceText: { fontSize: 9, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },

  // ─── Hero (form top) ───
  heroCard: {
    borderRadius: 16, overflow: 'hidden', backgroundColor: colors.white, marginBottom: spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 4,
  },
  heroImage: { width: '100%', height: 140, resizeMode: 'cover' },
  heroInfo: { padding: spacing.md },
  heroDesc: { fontSize: typography.fontSize.sm, color: colors.text.secondary, lineHeight: 20, marginBottom: 8 },
  heroMetaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  heroPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.primary[50], borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4,
  },
  heroPillText: { fontSize: 11, fontWeight: typography.fontWeight.semibold, color: colors.primary[600] },
  heroPillPrice: { backgroundColor: '#FEF3C7' },
  heroPillPriceText: { fontSize: 11, fontWeight: typography.fontWeight.bold, color: '#D97706' },

  // ─── Form cards ───
  formCard: {
    backgroundColor: colors.white, borderRadius: 14, padding: spacing.md, marginBottom: spacing.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  formLabel: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  formLabelText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: colors.text.primary },
  formHint: { fontSize: typography.fontSize.xs, color: colors.neutral[400], marginLeft: 'auto' },

  fieldButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.gray[50], borderWidth: 1.5, borderColor: colors.primary[100],
    borderRadius: 12, paddingVertical: 13, paddingHorizontal: spacing.md,
  },
  fieldButtonText: {
    fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold,
    color: colors.primary[700], textTransform: 'capitalize',
  },
  fieldButtonRelative: { position: 'relative' as any, overflow: 'hidden' as any },
  fieldPlaceholder: { color: colors.neutral[400] },
  fieldDisabled: { opacity: 0.4 },

  formCardDisabled: { opacity: 0.5 },

  // Time chips
  timeChipsScroll: { marginTop: 4 },
  timeChipsContainer: { flexDirection: 'row', gap: 8, paddingVertical: 4, paddingHorizontal: 2 },
  timeChip: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12,
    backgroundColor: colors.gray[50], borderWidth: 1.5, borderColor: colors.primary[100],
    alignItems: 'center', justifyContent: 'center', minWidth: 64,
  },
  timeChipSelected: {
    backgroundColor: '#1B3A5C', borderColor: '#1B3A5C',
    shadowColor: '#1B3A5C', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 4,
  },
  timeChipEnd: {
    backgroundColor: colors.gray[50], borderColor: '#FECACA',
  },
  timeChipEndSelected: {
    backgroundColor: '#DC2626', borderColor: '#DC2626',
    shadowColor: '#DC2626', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 4,
  },
  timeChipText: {
    fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold, color: colors.primary[700],
  },
  timeChipTextSelected: { color: '#FFFFFF' },
  timeChipDuration: {
    fontSize: 9, fontWeight: typography.fontWeight.medium, color: colors.neutral[400], marginTop: 2,
  },
  timeChipDurationSelected: { color: 'rgba(255,255,255,0.7)' },
  timeChipsEmpty: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14, backgroundColor: colors.gray[50], borderRadius: 10,
  },
  timeChipsEmptyText: { fontSize: typography.fontSize.xs, color: colors.neutral[400] },
  timeSelectedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto',
    backgroundColor: '#16A34A', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
  },
  timeSelectedBadgeEnd: { backgroundColor: '#DC2626' },
  timeSelectedBadgeText: { fontSize: 11, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },

  // Date chips
  dateChip: {
    alignItems: 'center', justifyContent: 'center', width: 58, paddingVertical: 10,
    borderRadius: 14, backgroundColor: colors.gray[50], borderWidth: 1.5, borderColor: colors.neutral[200],
  },
  dateChipSelected: {
    backgroundColor: colors.primary[600], borderColor: colors.primary[600],
    shadowColor: colors.primary[600], shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 5,
  },
  dateChipDay: { fontSize: 10, fontWeight: typography.fontWeight.semibold, color: colors.neutral[400], textTransform: 'capitalize' },
  dateChipDaySelected: { color: 'rgba(255,255,255,0.7)' },
  dateChipNum: { fontSize: 20, fontWeight: typography.fontWeight.bold, color: colors.text.primary, marginVertical: 2 },
  dateChipNumSelected: { color: '#FFFFFF' },
  dateChipMonth: { fontSize: 10, fontWeight: typography.fontWeight.medium, color: colors.neutral[400], textTransform: 'capitalize' },
  dateChipMonthSelected: { color: 'rgba(255,255,255,0.7)' },

  // Stepper
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  stepperBtn: {
    width: 44, height: 44, borderRadius: 14, borderWidth: 1.5, borderColor: colors.primary[200],
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white,
  },
  stepperBtnDisabled: { borderColor: colors.neutral[100] },
  stepperValue: {
    width: 56, height: 44, borderRadius: 12, backgroundColor: colors.primary[50],
    alignItems: 'center', justifyContent: 'center',
  },
  stepperValueText: { fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold, color: colors.primary[700] },

  // Feedback
  feedbackCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: 14, padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1,
  },
  feedbackOk: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
  feedbackNo: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  feedbackWait: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
  feedbackOccupied: { backgroundColor: '#FFF7ED', borderColor: '#FED7AA' },
  feedbackChecking: { backgroundColor: '#F9FAFB', borderColor: '#E5E7EB' },
  feedbackTitle: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold },
  feedbackReason: { fontSize: typography.fontSize.xs, color: colors.neutral[500], marginTop: 2 },

  // Rules
  rulesToggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rulesList: { marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.neutral[100] },
  ruleItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 8 },
  ruleDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary[400], marginTop: 6 },
  ruleText: { flex: 1, fontSize: typography.fontSize.xs, color: colors.text.secondary, lineHeight: 18 },

  // Confirm
  confirmBtn: {
    borderRadius: 14, overflow: 'hidden', marginTop: spacing.xs,
    shadowColor: '#1B3A5C', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  confirmBtnDisabled: { opacity: 0.5, shadowOpacity: 0 },
  confirmGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16,
  },
  confirmBtnText: { fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
  durationBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12, paddingVertical: 2, paddingHorizontal: 10,
  },
  durationBadgeText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },

  // ─── My Bookings ───
  subTabs: {
    flexDirection: 'row', backgroundColor: colors.neutral[100], borderRadius: 10, padding: 4, marginBottom: spacing.lg,
  },
  subTab: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  subTabActive: {
    backgroundColor: colors.white, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1, shadowRadius: 2, elevation: 2,
  },
  subTabText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium, color: colors.text.secondary },
  subTabTextActive: { color: colors.primary[500], fontWeight: typography.fontWeight.semibold },

  bookingCard: {
    backgroundColor: colors.white, borderRadius: 12, padding: spacing.md, marginBottom: spacing.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  bookingTop: { flexDirection: 'row', alignItems: 'center' },
  bookingImage: { width: 44, height: 44, borderRadius: 12, marginRight: spacing.md, resizeMode: 'cover' },
  bookingInfo: { flex: 1 },
  bookingName: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: colors.text.primary },
  bookingDate: { fontSize: typography.fontSize.sm, color: colors.text.secondary, marginTop: 2 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusPillText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.semibold },
  cancelBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.neutral[100],
  },
  cancelBtnText: { fontSize: typography.fontSize.sm, color: colors.error[500], fontWeight: typography.fontWeight.medium },

  queueRow: { flexDirection: 'row', paddingTop: spacing.xs },
  queueBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FEF3C7', borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 3,
    borderWidth: 1, borderColor: '#F59E0B',
  },
  queueBadgeText: { fontSize: 11, fontWeight: '700' as any, color: '#D97706' },

  bookingCardExpired: {
    borderColor: '#FECACA', borderWidth: 1, backgroundColor: '#FFF5F5',
  },
  expiredBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FEF2F2', paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 8, marginTop: spacing.xs,
  },
  expiredBannerText: {
    fontSize: typography.fontSize.xs, color: '#DC2626', fontWeight: typography.fontWeight.medium, flex: 1,
  },

  emptyState: { alignItems: 'center', paddingVertical: spacing['3xl'] },
  emptyText: { fontSize: typography.fontSize.base, color: colors.neutral[400], marginTop: spacing.md },
});
