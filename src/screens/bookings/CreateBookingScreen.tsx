import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Platform,
  Switch,
  Image,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useBookings, useTranslation } from '@/hooks';

let DateTimePicker: any = null;
if (Platform.OS !== 'web') {
  DateTimePicker = require('@react-native-community/datetimepicker').default;
}

type CreateBookingRoute = RouteProp<{ CreateBooking: { id: string } }, 'CreateBooking'>;

const DURATION_OPTIONS = [1, 2, 3, 4];

export const CreateBookingScreen = () => {
  const route = useRoute<CreateBookingRoute>();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { getAmenityById, createBooking } = useBookings();

  const amenity = getAmenityById(route.params.id);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState('10:00');
  const [selectedDuration, setSelectedDuration] = useState(1);
  const [acceptRules, setAcceptRules] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  if (!amenity) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{t('common.notFound')}</Text>
      </View>
    );
  }

  const hasSpots = amenity.availableSpots > 0;

  const handleDateChange = (event: any, date?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (date) setSelectedDate(date);
  };

  const handleTimeChange = (event: any, date?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (date) {
      const h = date.getHours().toString().padStart(2, '0');
      const m = date.getMinutes().toString().padStart(2, '0');
      setSelectedTime(`${h}:${m}`);
    }
  };

  const handleConfirm = () => {
    if (!acceptRules) {
      showAlert(t('common.error'), t('bookings.mustAcceptRules'));
      return;
    }

    try {
      const booking = createBooking({
        amenityId: amenity.id,
        date: selectedDate.toISOString().split('T')[0],
        startTime: selectedTime,
        duration: selectedDuration,
      });

      const dateStr = selectedDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

      if (booking.status === 'waitlisted') {
        showAlert(
          t('bookings.waitlistConfirmed'),
          t('bookings.waitlistConfirmedMsg', { amenity: amenity.name }),
          [{ text: t('common.ok'), onPress: () => navigation.goBack() }]
        );
      } else {
        showAlert(
          t('bookings.bookingConfirmed'),
          t('bookings.bookingConfirmedMsg', { amenity: amenity.name, date: dateStr, time: selectedTime }),
          [{ text: t('common.ok'), onPress: () => navigation.goBack() }]
        );
      }
    } catch {
      showAlert(t('common.error'), t('common.unknownError'));
    }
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
            <Text style={styles.headerTitle}>{t('bookings.bookNow')}</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Amenity Summary */}
          <View style={styles.summaryCard}>
            <Image source={{ uri: amenity.image }} style={styles.summaryImage} />
            <View style={styles.summaryInfo}>
              <Text style={styles.summaryName}>{amenity.name}</Text>
              <Text style={styles.summaryAvail}>
                {hasSpots
                  ? t('bookings.capacityIndicator', { available: amenity.availableSpots, total: amenity.capacity })
                  : t('bookings.waitlistActive')}
              </Text>
            </View>
          </View>

          {/* Date Selection */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="calendar-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.cardTitle}>{t('bookings.selectDate')}</Text>
            </View>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateButtonText}>
                {selectedDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </Text>
              <Ionicons name="calendar" size={20} color={colors.primary[500]} />
            </TouchableOpacity>

            {showDatePicker && Platform.OS !== 'web' && DateTimePicker && (
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            )}
            {Platform.OS === 'web' && (
              <TextInput
                style={styles.webInput}
                value={selectedDate.toISOString().split('T')[0]}
                onChangeText={(text) => {
                  const d = new Date(text);
                  if (!isNaN(d.getTime())) setSelectedDate(d);
                }}
                placeholder="YYYY-MM-DD"
              />
            )}
          </View>

          {/* Time Selection */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="time-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.cardTitle}>{t('bookings.selectTime')}</Text>
            </View>
            {Platform.OS === 'web' ? (
              <TextInput
                style={styles.timeInput}
                value={selectedTime}
                onChangeText={setSelectedTime}
                placeholder="10:00"
              />
            ) : (
              <TouchableOpacity
                style={styles.timeButton}
                onPress={() => setShowTimePicker(true)}
              >
                <Text style={styles.timeButtonText}>{selectedTime}</Text>
              </TouchableOpacity>
            )}

            {showTimePicker && Platform.OS !== 'web' && DateTimePicker && (
              <DateTimePicker
                value={new Date(`2000-01-01T${selectedTime}`)}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleTimeChange}
                is24Hour={true}
              />
            )}
          </View>

          {/* Duration Selection */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="hourglass-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.cardTitle}>{t('bookings.duration')}</Text>
            </View>
            <View style={styles.durationRow}>
              {DURATION_OPTIONS.map((dur) => (
                <TouchableOpacity
                  key={dur}
                  style={[styles.durationPill, selectedDuration === dur && styles.durationPillActive]}
                  onPress={() => setSelectedDuration(dur)}
                >
                  <Text style={[styles.durationPillText, selectedDuration === dur && styles.durationPillTextActive]}>
                    {t('bookings.hours', { count: dur })}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Capacity Indicator */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="people-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.cardTitle}>{t('bookings.capacity')}</Text>
            </View>
            <View style={styles.capacityRow}>
              <View style={styles.capacityBar}>
                <View
                  style={[
                    styles.capacityFill,
                    {
                      width: `${(amenity.availableSpots / amenity.capacity) * 100}%`,
                      backgroundColor: hasSpots ? colors.success[500] : colors.error[500],
                    },
                  ]}
                />
              </View>
              <Text style={styles.capacityText}>
                {t('bookings.capacityIndicator', { available: amenity.availableSpots, total: amenity.capacity })}
              </Text>
            </View>
          </View>

          {/* Accept Rules */}
          <View style={styles.rulesCard}>
            <View style={styles.rulesToggle}>
              <Switch
                value={acceptRules}
                onValueChange={setAcceptRules}
                trackColor={{ false: colors.neutral[200], true: colors.primary[300] }}
                thumbColor={acceptRules ? colors.primary[500] : colors.neutral[400]}
              />
              <Text style={styles.rulesLabel}>{t('bookings.acceptRules')}</Text>
            </View>
            {amenity.rules.length > 0 && (
              <View style={styles.rulesList}>
                {amenity.rules.map((rule, i) => (
                  <View key={i} style={styles.ruleItem}>
                    <Text style={styles.ruleBullet}>-</Text>
                    <Text style={styles.ruleText}>{rule}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Confirm Button */}
          <TouchableOpacity
            style={[styles.confirmButton, !acceptRules && styles.confirmButtonDisabled]}
            onPress={handleConfirm}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-circle-outline" size={22} color="#FFFFFF" />
            <Text style={styles.confirmButtonText}>{t('bookings.confirmBooking')}</Text>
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
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50] },
  errorText: { fontSize: typography.fontSize.lg, color: colors.text.secondary },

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

  // Summary
  summaryCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: 14,
    padding: spacing.md, marginBottom: spacing.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  summaryImage: {
    width: 52, height: 52, borderRadius: 16,
    marginRight: spacing.md, resizeMode: 'cover',
  },
  summaryInfo: { flex: 1 },
  summaryName: { fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: colors.text.primary },
  summaryAvail: { fontSize: typography.fontSize.sm, color: colors.text.secondary, marginTop: 2 },

  // Cards
  card: {
    backgroundColor: colors.white, borderRadius: 14, padding: spacing.lg, marginBottom: spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.md },
  cardTitle: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, color: colors.text.primary },

  // Date
  dateButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.primary[50], borderWidth: 2, borderColor: colors.primary[200],
    borderRadius: 12, padding: spacing.md,
  },
  dateButtonText: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: colors.primary[700], textTransform: 'capitalize' },
  webInput: {
    backgroundColor: colors.primary[50], borderWidth: 2, borderColor: colors.primary[200],
    borderRadius: 12, padding: spacing.md, fontSize: typography.fontSize.base, color: colors.primary[700],
    marginTop: spacing.sm,
  },

  // Time
  timeButton: {
    backgroundColor: colors.primary[50], borderWidth: 2, borderColor: colors.primary[200],
    borderRadius: 12, padding: spacing.md, alignItems: 'center',
  },
  timeButtonText: {
    fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, color: colors.primary[700],
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  timeInput: {
    backgroundColor: colors.primary[50], borderWidth: 2, borderColor: colors.primary[200],
    borderRadius: 12, padding: spacing.md, textAlign: 'center',
    fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold as any,
    color: colors.primary[700], fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },

  // Duration
  durationRow: { flexDirection: 'row', gap: spacing.sm },
  durationPill: {
    flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center',
    borderWidth: 2, borderColor: colors.primary[200], backgroundColor: colors.primary[50],
  },
  durationPillActive: { backgroundColor: colors.primary[500], borderColor: colors.primary[500] },
  durationPillText: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, color: colors.primary[500] },
  durationPillTextActive: { color: '#FFFFFF' },

  // Capacity
  capacityRow: { gap: spacing.sm },
  capacityBar: { height: 8, backgroundColor: colors.neutral[100], borderRadius: 4, overflow: 'hidden' },
  capacityFill: { height: '100%', borderRadius: 4 },
  capacityText: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium, color: colors.text.secondary, textAlign: 'center' },

  // Rules
  rulesCard: {
    backgroundColor: colors.white, borderRadius: 14, padding: spacing.lg, marginBottom: spacing.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  rulesToggle: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rulesLabel: { flex: 1, fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium, color: colors.text.primary },
  rulesList: { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.neutral[100] },
  ruleItem: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  ruleBullet: { fontSize: typography.fontSize.sm, color: colors.neutral[400] },
  ruleText: { flex: 1, fontSize: typography.fontSize.xs, color: colors.text.secondary, lineHeight: 18 },

  // Confirm
  confirmButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.primary[500], paddingVertical: 16, borderRadius: 14,
    shadowColor: colors.primary[500], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  confirmButtonDisabled: { opacity: 0.5 },
  confirmButtonText: { fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, color: '#FFFFFF' },
});
