import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Image,
  FlatList,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useBookings, useTranslation } from '@/hooks';
import { Amenity, TimeSlot } from '@/types/booking.types';

// ─── Helpers ────────────────────────────────────────────────────────────────

const DAY_NAMES_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_NAMES_FR = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

function getWeekDays(startDate: Date, lang: string) {
  const days = [];
  const names = lang === 'fr' ? DAY_NAMES_FR : DAY_NAMES_EN;
  for (let i = 0; i < 7; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    days.push({
      date: d,
      dayName: names[d.getDay()],
      dayNum: d.getDate(),
      isToday: d.toDateString() === new Date().toDateString(),
      dateStr: d.toISOString().split('T')[0],
    });
  }
  return days;
}

// ─── Main Component ─────────────────────────────────────────────────────────

export const BookingsScreen = () => {
  const navigation = useNavigation();
  const { t, currentLanguage } = useTranslation();
  const { amenities, upcomingBookings, pastBookings, cancelBooking, getTimeSlots, createBooking } = useBookings();

  const [activeTab, setActiveTab] = useState<'amenities' | 'my-bookings'>('amenities');
  const [bookingsSubTab, setBookingsSubTab] = useState<'upcoming' | 'past'>('upcoming');
  const [selectedAmenity, setSelectedAmenity] = useState<Amenity | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [weekStart] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const scrollRef = useRef<ScrollView>(null);
  const weekDays = getWeekDays(weekStart, currentLanguage);
  const timeSlots = selectedAmenity ? getTimeSlots(selectedAmenity.id, selectedDate.toISOString().split('T')[0]) : [];

  // Reset slot when date/amenity changes
  useEffect(() => {
    setSelectedSlot(null);
  }, [selectedDate, selectedAmenity]);

  const handleSelectAmenity = (amenity: Amenity) => {
    if (selectedAmenity?.id === amenity.id) {
      setSelectedAmenity(null);
      return;
    }
    setSelectedAmenity(amenity);
    setSelectedDate(new Date());
    setSelectedSlot(null);
    // Scroll down to show booking panel
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 300);
  };

  const handleConfirmBooking = () => {
    if (!selectedAmenity || !selectedSlot) return;

    try {
      const booking = createBooking({
        amenityId: selectedAmenity.id,
        date: selectedDate.toISOString().split('T')[0],
        startTime: selectedSlot.startTime,
        duration: 1,
      });

      const dateStr = selectedDate.toLocaleDateString(currentLanguage === 'fr' ? 'fr-FR' : 'en-US', {
        day: 'numeric',
        month: 'long',
      });

      if (booking.status === 'waitlisted') {
        showAlert(
          t('bookings.waitlistConfirmed'),
          t('bookings.waitlistConfirmedMsg', { amenity: selectedAmenity.name }),
          [{ text: t('common.ok'), onPress: () => { setSelectedAmenity(null); setSelectedSlot(null); } }]
        );
      } else {
        showAlert(
          t('bookings.bookingConfirmed'),
          t('bookings.bookingConfirmedMsg', { amenity: selectedAmenity.name, date: dateStr, time: selectedSlot.startTime }),
          [{ text: t('common.ok'), onPress: () => { setSelectedAmenity(null); setSelectedSlot(null); } }]
        );
      }
    } catch {
      showAlert(t('common.error'), t('common.unknownError'));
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

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'upcoming': return { label: t('bookings.upcoming'), color: colors.primary[600], bg: colors.primary[50] };
      case 'waitlisted': return { label: t('bookings.waitlisted'), color: '#F59E0B', bg: '#FEF3C7' };
      case 'completed': return { label: t('bookings.completed'), color: colors.success[600], bg: colors.success[50] };
      case 'cancelled': return { label: t('bookings.cancelled'), color: colors.neutral[500], bg: colors.neutral[100] };
      default: return { label: status, color: colors.neutral[500], bg: colors.neutral[100] };
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(Date.now() + 86400000);
    if (date.toDateString() === today.toDateString()) return currentLanguage === 'fr' ? "Aujourd'hui" : 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return currentLanguage === 'fr' ? 'Demain' : 'Tomorrow';
    return date.toLocaleDateString(currentLanguage === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'short' });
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
              <Ionicons name="calendar-outline" size={24} color="#FFFFFF" />
              <Text style={styles.headerTitle}>{t('bookings.title')}</Text>
            </View>
            <TouchableOpacity
              style={styles.myBookingsBtn}
              onPress={() => setActiveTab(activeTab === 'amenities' ? 'my-bookings' : 'amenities')}
            >
              <Ionicons
                name={activeTab === 'amenities' ? 'calendar' : 'grid-outline'}
                size={14}
                color={colors.primary[700]}
              />
              <Text style={styles.myBookingsBtnText}>
                {activeTab === 'amenities' ? t('bookings.myBookings') : t('bookings.amenities')}
              </Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView ref={scrollRef} style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* ─── AMENITIES TAB ─── */}
          {activeTab === 'amenities' && (
            <>
              <Text style={styles.subtitle}>{t('bookings.allAvailable')}</Text>

              {/* Grid 2x2 */}
              <View style={styles.grid}>
                {amenities.map((amenity) => {
                  const hasSpots = amenity.availableSpots > 0;
                  const isSelected = selectedAmenity?.id === amenity.id;
                  return (
                    <TouchableOpacity
                      key={amenity.id}
                      style={[styles.gridCard, isSelected && styles.gridCardSelected]}
                      onPress={() => handleSelectAmenity(amenity)}
                      activeOpacity={0.85}
                    >
                      <Image source={{ uri: amenity.image }} style={styles.gridImage} />
                      <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.7)']}
                        style={styles.gridOverlay}
                      >
                        <Text style={styles.gridName}>{amenity.name}</Text>
                        <View style={[styles.gridBadge, { backgroundColor: hasSpots ? '#22C55E' : '#EF4444' }]}>
                          <View style={[styles.gridBadgeDot, { backgroundColor: hasSpots ? '#86EFAC' : '#FCA5A5' }]} />
                          <Text style={styles.gridBadgeText}>
                            {hasSpots ? t('bookings.reservationsAvailable') : t('bookings.reservationsFull')}
                          </Text>
                        </View>
                      </LinearGradient>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* ─── Selected Amenity Booking Panel ─── */}
              {selectedAmenity && (
                <View style={styles.bookingPanel}>
                  {/* Amenity info */}
                  <View style={styles.panelHeader}>
                    <Image source={{ uri: selectedAmenity.image }} style={styles.panelImage} />
                    <View style={styles.panelHeaderInfo}>
                      <Text style={styles.panelName}>{selectedAmenity.name}</Text>
                      <Text style={styles.panelHours}>
                        {t('bookings.openDaily', { open: selectedAmenity.openTime, close: selectedAmenity.closeTime })}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => setSelectedAmenity(null)}>
                      <Ionicons name="close-circle" size={24} color={colors.neutral[400]} />
                    </TouchableOpacity>
                  </View>

                  {/* Week Calendar */}
                  <View style={styles.calendarRow}>
                    {weekDays.map((day) => {
                      const isActive = day.dateStr === selectedDate.toISOString().split('T')[0];
                      return (
                        <TouchableOpacity
                          key={day.dateStr}
                          style={[styles.calendarDay, isActive && styles.calendarDayActive]}
                          onPress={() => setSelectedDate(day.date)}
                        >
                          <Text style={[styles.calendarDayName, isActive && styles.calendarDayNameActive]}>
                            {day.isToday ? t('bookings.today') : day.dayName}
                          </Text>
                          <Text style={[styles.calendarDayNum, isActive && styles.calendarDayNumActive]}>
                            {day.dayNum}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* Time Slots */}
                  <View style={styles.slotsContainer}>
                    {timeSlots.map((slot) => {
                      const isActive = selectedSlot?.startTime === slot.startTime;
                      return (
                        <TouchableOpacity
                          key={slot.startTime}
                          style={[
                            styles.slotRow,
                            !slot.available && styles.slotRowUnavailable,
                            isActive && styles.slotRowActive,
                          ]}
                          onPress={() => slot.available && setSelectedSlot(slot)}
                          disabled={!slot.available}
                          activeOpacity={0.7}
                        >
                          <Text style={[
                            styles.slotTime,
                            !slot.available && styles.slotTimeUnavailable,
                            isActive && styles.slotTimeActive,
                          ]}>
                            {slot.startTime} - {slot.endTime}
                          </Text>
                          <View style={[
                            styles.slotBadge,
                            slot.available
                              ? (isActive ? styles.slotBadgeActive : styles.slotBadgeAvailable)
                              : styles.slotBadgeUnavailable,
                          ]}>
                            <Text style={[
                              styles.slotBadgeText,
                              slot.available
                                ? (isActive ? styles.slotBadgeTextActive : styles.slotBadgeTextAvailable)
                                : styles.slotBadgeTextUnavailable,
                            ]}>
                              {slot.available ? t('bookings.available') : t('bookings.booked')}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* Confirm Button */}
                  <TouchableOpacity
                    style={[styles.confirmBtn, !selectedSlot && styles.confirmBtnDisabled]}
                    onPress={handleConfirmBooking}
                    disabled={!selectedSlot}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.confirmBtnText}>{t('bookings.confirmBooking')}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}

          {/* ─── MY BOOKINGS TAB ─── */}
          {activeTab === 'my-bookings' && (
            <>
              {/* Sub tabs */}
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
                    const statusCfg = getStatusConfig(booking.status);
                    return (
                      <View key={booking.id} style={styles.bookingCard}>
                        <View style={styles.bookingTop}>
                          <Image source={{ uri: booking.amenityImage }} style={styles.bookingImage} />
                          <View style={styles.bookingInfo}>
                            <Text style={styles.bookingName}>{booking.amenityName}</Text>
                            <Text style={styles.bookingDate}>
                              {formatDate(booking.date)} | {booking.startTime} - {booking.endTime}
                            </Text>
                          </View>
                          <View style={[styles.statusPill, { backgroundColor: statusCfg.bg }]}>
                            <Text style={[styles.statusPillText, { color: statusCfg.color }]}>
                              {statusCfg.label}
                            </Text>
                          </View>
                        </View>
                        {booking.status === 'upcoming' && (
                          <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={() => handleCancelBooking(booking.id)}
                          >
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
                    const statusCfg = getStatusConfig(booking.status);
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
                          <View style={[styles.statusPill, { backgroundColor: statusCfg.bg }]}>
                            <Text style={[styles.statusPillText, { color: statusCfg.color }]}>
                              {statusCfg.label}
                            </Text>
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

// ─── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1B3A5C' },
  container: { flex: 1, backgroundColor: colors.gray[50] },

  // Header
  gradientHeader: {
    paddingTop: 16, paddingBottom: 20, paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitleLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerTitle: { fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
  myBookingsBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#E8792B', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  myBookingsBtnText: {
    fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.bold, color: '#FFFFFF',
  },

  scrollView: { flex: 1 },
  content: { padding: spacing.lg },

  // Subtitle
  subtitle: {
    fontSize: typography.fontSize.sm, color: colors.text.secondary, marginBottom: spacing.md,
  },

  // Grid
  grid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 12,
  },
  gridCard: {
    width: '48%' as any,
    flexBasis: '48%' as any,
    flexGrow: 0,
    height: 150,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.neutral[200],
  },
  gridCardSelected: {
    borderWidth: 3, borderColor: colors.primary[500],
  },
  gridImage: {
    width: '100%', height: '100%',
    resizeMode: 'cover',
  },
  gridOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 10, paddingBottom: 10, paddingTop: 30,
  },
  gridName: {
    fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF', marginBottom: 4,
  },
  gridBadge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, gap: 4,
  },
  gridBadgeDot: {
    width: 6, height: 6, borderRadius: 3,
  },
  gridBadgeText: {
    fontSize: 9, fontWeight: typography.fontWeight.bold, color: '#FFFFFF',
  },

  // Booking Panel
  bookingPanel: {
    backgroundColor: colors.white, borderRadius: 16, padding: spacing.lg,
    marginTop: spacing.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 4,
  },
  panelHeader: {
    flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg, gap: 10,
  },
  panelImage: {
    width: 44, height: 44, borderRadius: 12, resizeMode: 'cover',
  },
  panelHeaderInfo: { flex: 1 },
  panelName: {
    fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: colors.text.primary,
  },
  panelHours: {
    fontSize: typography.fontSize.xs, color: colors.text.secondary, marginTop: 2,
  },

  // Calendar
  calendarRow: {
    flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.lg,
    backgroundColor: colors.gray[50], borderRadius: 12, padding: 6,
  },
  calendarDay: {
    flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10,
  },
  calendarDayActive: {
    backgroundColor: colors.primary[500],
  },
  calendarDayName: {
    fontSize: 10, fontWeight: typography.fontWeight.semibold, color: colors.text.secondary,
    marginBottom: 2, textTransform: 'uppercase',
  },
  calendarDayNameActive: { color: '#FFFFFF' },
  calendarDayNum: {
    fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: colors.text.primary,
  },
  calendarDayNumActive: { color: '#FFFFFF' },

  // Slots
  slotsContainer: {
    gap: 8, marginBottom: spacing.lg,
  },
  slotRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14, paddingHorizontal: spacing.md,
    borderRadius: 12, borderWidth: 1, borderColor: colors.border.light,
    backgroundColor: colors.white,
  },
  slotRowUnavailable: {
    backgroundColor: colors.neutral[50], opacity: 0.6,
  },
  slotRowActive: {
    borderColor: colors.primary[500], backgroundColor: colors.primary[50],
  },
  slotTime: {
    fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: colors.text.primary,
  },
  slotTimeUnavailable: { color: colors.neutral[400] },
  slotTimeActive: { color: colors.primary[700] },
  slotBadge: {
    paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10,
  },
  slotBadgeAvailable: { backgroundColor: '#DCFCE7' },
  slotBadgeActive: { backgroundColor: colors.primary[500] },
  slotBadgeUnavailable: { backgroundColor: colors.neutral[100] },
  slotBadgeText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.semibold },
  slotBadgeTextAvailable: { color: '#16A34A' },
  slotBadgeTextActive: { color: '#FFFFFF' },
  slotBadgeTextUnavailable: { color: colors.neutral[400] },

  // Confirm
  confirmBtn: {
    backgroundColor: colors.primary[500], paddingVertical: 16, borderRadius: 14, alignItems: 'center',
    shadowColor: colors.primary[500], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  confirmBtnDisabled: { opacity: 0.4 },
  confirmBtnText: {
    fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: '#FFFFFF',
  },

  // Sub tabs
  subTabs: {
    flexDirection: 'row', backgroundColor: colors.neutral[100], borderRadius: 10, padding: 4, marginBottom: spacing.lg,
  },
  subTab: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  subTabActive: { backgroundColor: colors.white, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  subTabText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium, color: colors.text.secondary },
  subTabTextActive: { color: colors.primary[500], fontWeight: typography.fontWeight.semibold },

  // Booking cards
  bookingCard: {
    backgroundColor: colors.white, borderRadius: 12, padding: spacing.md, marginBottom: spacing.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  bookingTop: { flexDirection: 'row', alignItems: 'center' },
  bookingImage: {
    width: 44, height: 44, borderRadius: 12, marginRight: spacing.md, resizeMode: 'cover',
  },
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

  // Empty
  emptyState: { alignItems: 'center', paddingVertical: spacing['3xl'] },
  emptyText: { fontSize: typography.fontSize.base, color: colors.neutral[400], marginTop: spacing.md },
});
