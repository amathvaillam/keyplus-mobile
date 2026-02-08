import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  SafeAreaView,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Input, Button, Card } from '@/components/common';
import { colors, typography, spacing } from '@/theme';
import { useInvitations, useTranslation } from '@/hooks';
import { VisitorType } from '@/types/invitation.types';
let DateTimePicker: any = null;
if (Platform.OS !== 'web') {
  DateTimePicker = require('@react-native-community/datetimepicker').default;
}
import {
  validatePhone,
  validateEmail,
  validatePlateNumber,
  validateName,
  validateDuration,
  ValidationMessages,
  sanitizeInput,
} from '@/utils/validation';

interface FormData {
  visitorName: string;
  phone: string;
  email: string;
  plateNumber: string;
  visitorType: VisitorType;
  parkingRequired: boolean;
  visitDate: Date;
  visitTimeStart: string;
  visitTimeEnd: string;
  expectedDuration: string;
  notes: string;
}

export const CreateInvitationScreen = () => {
  const navigation = useNavigation();
  const { createInvitationAsync, isCreating } = useInvitations();
  const { t } = useTranslation();

  // Form state
  const [formData, setFormData] = useState<FormData>({
    visitorName: '',
    phone: '',
    email: '',
    plateNumber: '',
    visitorType: VisitorType.GUEST,
    parkingRequired: false,
    visitDate: new Date(),
    visitTimeStart: '09:00',
    visitTimeEnd: '17:00',
    expectedDuration: '4',
    notes: '',
  });

  // Date picker states
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  // Form errors
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    // Visitor name - strict validation
    if (!formData.visitorName.trim()) {
      newErrors.visitorName = ValidationMessages.name.required;
    } else if (!validateName(formData.visitorName)) {
      newErrors.visitorName = ValidationMessages.name.invalid;
    }

    // Phone - strict validation
    if (!formData.phone.trim()) {
      newErrors.phone = ValidationMessages.phone.required;
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = ValidationMessages.phone.invalid;
    }

    // Email - optional but must be valid if provided
    if (formData.email.trim()) {
      if (!validateEmail(formData.email)) {
        newErrors.email = ValidationMessages.email.invalid;
      }
    }

    // Plate number - optional but must be valid if provided
    if (formData.plateNumber.trim()) {
      if (!validatePlateNumber(formData.plateNumber)) {
        newErrors.plateNumber = ValidationMessages.plateNumber.invalid;
      }
    }

    // Expected duration - strict validation
    if (!validateDuration(formData.expectedDuration, 1, 24)) {
      newErrors.expectedDuration = ValidationMessages.duration.invalid;
    }

    // Visit date must be today or in the future
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const visitDate = new Date(formData.visitDate);
    visitDate.setHours(0, 0, 0, 0);
    if (visitDate < today) {
      newErrors.visitDate = t('invitations.dateMustBeFuture');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      showAlert(
        t('invitations.validationError'),
        t('invitations.correctErrors'),
        [{ text: t('common.ok') }]
      );
      return;
    }

    try {
      // Sanitize user inputs pour éviter XSS
      const sanitizedNotes = formData.notes.trim()
        ? sanitizeInput(formData.notes.trim())
        : undefined;

      // Construire la date/heure d'arrivée prévue (expectedArrival)
      const visitDateStr = formData.visitDate.toISOString().split('T')[0];
      const expectedArrival = `${visitDateStr}T${formData.visitTimeStart}:00.000Z`;

      await createInvitationAsync({
        name: sanitizeInput(formData.visitorName.trim()),
        phone: formData.phone.trim(),
        plateNumber: formData.plateNumber.trim() ? formData.plateNumber.toUpperCase().trim() : undefined,
        visitorType: formData.visitorType,
        parkingRequired: formData.parkingRequired,
        expectedArrival: expectedArrival,
        expectedDuration: parseInt(formData.expectedDuration) || 4,
        notes: sanitizedNotes,
      } as any);

      // Success - Afficher message et retourner
      showAlert(
        t('invitations.created'),
        t('invitations.invitedSuccess', { name: formData.visitorName }),
        [
          {
            text: t('common.ok'),
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      // Error - Afficher message détaillé
      const errorMessage = error?.message || error?.error || t('invitations.createError');

      showAlert(
        t('common.error'),
        errorMessage,
        [{ text: t('common.ok') }]
      );
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setFormData({ ...formData, visitDate: selectedDate });
    }
  };

  const onStartTimeChange = (event: any, selectedDate?: Date) => {
    setShowStartTimePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const hours = selectedDate.getHours().toString().padStart(2, '0');
      const minutes = selectedDate.getMinutes().toString().padStart(2, '0');
      setFormData({ ...formData, visitTimeStart: `${hours}:${minutes}` });
    }
  };

  const onEndTimeChange = (event: any, selectedDate?: Date) => {
    setShowEndTimePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const hours = selectedDate.getHours().toString().padStart(2, '0');
      const minutes = selectedDate.getMinutes().toString().padStart(2, '0');
      setFormData({ ...formData, visitTimeEnd: `${hours}:${minutes}` });
    }
  };

  const visitorTypes = [
    { value: VisitorType.GUEST, label: t('invitations.guest'), icon: 'person-outline' as const },
    { value: VisitorType.FAMILY, label: t('invitations.family'), icon: 'people-outline' as const },
    { value: VisitorType.SERVICE, label: t('invitations.service'), icon: 'construct-outline' as const },
  ];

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
              <Ionicons name="arrow-back" size={24} color="#ffffff" />
            </TouchableOpacity>
            <Text style={styles.title}>{t('invitations.newInvitation')}</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Loading indicator */}
          {isCreating && (
            <View style={styles.loadingOverlay}>
              <View style={styles.loadingCard}>
                <ActivityIndicator size="large" color={colors.primary[500]} />
                <Text style={styles.loadingText}>{t('invitations.creatingText')}</Text>
              </View>
            </View>
          )}

          {/* Visitor Information */}
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>{t('invitations.visitorInfo')}</Text>

            <Input
              label={t('invitations.visitorName')}
              value={formData.visitorName}
              onChangeText={(text) => setFormData({ ...formData, visitorName: text })}
              placeholder="Jean Dupont"
              error={errors.visitorName}
              autoCapitalize="words"
              editable={!isCreating}
            />

            <Input
              label={t('invitations.phone')}
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              placeholder="+221 77 123 45 67"
              error={errors.phone}
              keyboardType="phone-pad"
              editable={!isCreating}
            />

            <Input
              label={t('invitations.email')}
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              placeholder="jean.dupont@example.com"
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isCreating}
            />

            <Input
              label={t('invitations.licensePlate')}
              value={formData.plateNumber}
              onChangeText={(text) => setFormData({ ...formData, plateNumber: text.toUpperCase() })}
              placeholder="DK 1234 AA"
              error={errors.plateNumber}
              autoCapitalize="characters"
              editable={!isCreating}
            />

            {/* Visitor Type Selector */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('invitations.visitorType')}</Text>
              <View style={styles.typeRow}>
                {visitorTypes.map((type) => {
                  const isSelected = formData.visitorType === type.value;
                  return (
                    <TouchableOpacity
                      key={type.value}
                      style={[styles.typePill, isSelected && styles.typePillActive]}
                      onPress={() => setFormData({ ...formData, visitorType: type.value })}
                      disabled={isCreating}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={type.icon}
                        size={16}
                        color={isSelected ? '#FFFFFF' : colors.primary[500]}
                      />
                      <Text style={[styles.typePillText, isSelected && styles.typePillTextActive]}>
                        {type.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </Card>

          {/* Visit Date & Time */}
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>{t('invitations.visitDateTime')}</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('invitations.visitDate')}</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
                disabled={isCreating}
              >
                <Text style={styles.dateButtonText}>
                  {formData.visitDate.toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </Text>
                <Ionicons name="calendar" size={20} color={colors.primary[600]} />
              </TouchableOpacity>
              {errors.visitDate && (
                <Text style={styles.errorText}>{errors.visitDate}</Text>
              )}
            </View>

            {showDatePicker && Platform.OS !== 'web' && DateTimePicker && (
              <DateTimePicker
                value={formData.visitDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onDateChange}
                minimumDate={new Date()}
              />
            )}
            {Platform.OS === 'web' && (
              <TextInput
                style={styles.webDateInput}
                value={formData.visitDate.toISOString().split('T')[0]}
                onChangeText={(text) => {
                  const date = new Date(text);
                  if (!isNaN(date.getTime())) {
                    setFormData({ ...formData, visitDate: date });
                  }
                }}
                placeholder="YYYY-MM-DD"
              />
            )}

            <View style={styles.timeRow}>
              <View style={styles.timeInput}>
                <Text style={styles.label}>{t('invitations.startTime')}</Text>
                {Platform.OS === 'web' ? (
                  <TextInput
                    style={[styles.timeButton, styles.webTimeInput]}
                    value={formData.visitTimeStart}
                    onChangeText={(text) => setFormData({ ...formData, visitTimeStart: text })}
                    placeholder="09:00"
                    editable={!isCreating}
                  />
                ) : (
                  <TouchableOpacity
                    style={styles.timeButton}
                    onPress={() => setShowStartTimePicker(true)}
                    disabled={isCreating}
                  >
                    <Text style={styles.timeButtonText}>{formData.visitTimeStart}</Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.timeInput}>
                <Text style={styles.label}>{t('invitations.endTime')}</Text>
                {Platform.OS === 'web' ? (
                  <TextInput
                    style={[styles.timeButton, styles.webTimeInput]}
                    value={formData.visitTimeEnd}
                    onChangeText={(text) => setFormData({ ...formData, visitTimeEnd: text })}
                    placeholder="17:00"
                    editable={!isCreating}
                  />
                ) : (
                  <TouchableOpacity
                    style={styles.timeButton}
                    onPress={() => setShowEndTimePicker(true)}
                    disabled={isCreating}
                  >
                    <Text style={styles.timeButtonText}>{formData.visitTimeEnd}</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {showStartTimePicker && Platform.OS !== 'web' && DateTimePicker && (
              <DateTimePicker
                value={new Date(`2000-01-01T${formData.visitTimeStart}`)}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onStartTimeChange}
                is24Hour={true}
              />
            )}

            {showEndTimePicker && Platform.OS !== 'web' && DateTimePicker && (
              <DateTimePicker
                value={new Date(`2000-01-01T${formData.visitTimeEnd}`)}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onEndTimeChange}
                is24Hour={true}
              />
            )}

            <Input
              label={t('invitations.allowedDuration')}
              value={formData.expectedDuration}
              onChangeText={(text) => setFormData({ ...formData, expectedDuration: text })}
              placeholder="4"
              error={errors.expectedDuration}
              keyboardType="numeric"
              editable={!isCreating}
            />
          </Card>

          {/* Parking Required */}
          <Card style={styles.card}>
            <View style={styles.parkingRow}>
              <View style={styles.parkingLeft}>
                <Ionicons name="car" size={20} color={colors.primary[500]} />
                <Text style={styles.parkingLabel}>{t('invitations.parkingRequired')}</Text>
              </View>
              <View style={styles.parkingToggle}>
                <Text style={[
                  styles.parkingToggleLabel,
                  !formData.parkingRequired && styles.parkingToggleLabelActive,
                ]}>
                  {t('invitations.parkingNo')}
                </Text>
                <Switch
                  value={formData.parkingRequired}
                  onValueChange={(value) => setFormData({ ...formData, parkingRequired: value })}
                  trackColor={{ false: colors.neutral[200], true: colors.primary[300] }}
                  thumbColor={formData.parkingRequired ? colors.primary[500] : colors.neutral[400]}
                  disabled={isCreating}
                />
                <Text style={[
                  styles.parkingToggleLabel,
                  formData.parkingRequired && styles.parkingToggleLabelActive,
                ]}>
                  {t('invitations.parkingYes')}
                </Text>
              </View>
            </View>
          </Card>

          {/* Additional Information */}
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>{t('invitations.additionalInfo')}</Text>

            <Input
              label={t('invitations.notes')}
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
              placeholder="..."
              multiline
              numberOfLines={4}
              style={styles.notesInput}
              editable={!isCreating}
            />
          </Card>

          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={20} color={colors.primary[600]} />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>{t('common.info')}</Text>
              <Text style={styles.infoText}>
                {t('invitations.infoMessage')}
              </Text>
            </View>
          </View>

          <View style={styles.footer}>
            <Button
              title={t('invitations.cancelButton')}
              onPress={() => navigation.goBack()}
              variant="outline"
              style={[styles.cancelButton, styles.cancelButtonStyle]}
              textStyle={styles.cancelButtonText}
              disabled={isCreating}
            />
            <Button
              title={isCreating ? t('invitations.creatingText') : t('invitations.createButton')}
              onPress={handleSubmit}
              disabled={isCreating}
              loading={isCreating}
              style={styles.submitButton}
            />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1B3A5C',
  },
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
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
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: '#ffffff',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },
  card: {
    marginBottom: spacing.lg,
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },

  // Visitor Type Selector
  typeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  typePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary[200],
    backgroundColor: colors.primary[50],
  },
  typePillActive: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  typePillText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary[500],
  },
  typePillTextActive: {
    color: '#FFFFFF',
  },

  // Parking Toggle
  parkingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  parkingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  parkingLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  parkingToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  parkingToggleLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.neutral[400],
  },
  parkingToggleLabelActive: {
    color: colors.primary[500],
    fontWeight: typography.fontWeight.semibold,
  },

  dateButton: {
    backgroundColor: colors.primary[50],
    borderWidth: 2,
    borderColor: colors.primary[200],
    borderRadius: 12,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.primary[700],
    fontWeight: typography.fontWeight.semibold,
    textTransform: 'capitalize',
  },
  timeRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  timeInput: {
    flex: 1,
  },
  timeButton: {
    backgroundColor: colors.primary[50],
    borderWidth: 2,
    borderColor: colors.primary[200],
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
  },
  timeButtonText: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary[700],
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  notesInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: typography.fontSize.xs,
    color: colors.error[600],
    marginTop: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing['2xl'],
  },
  cancelButton: {
    flex: 1,
  },
  cancelButtonStyle: {
    borderColor: colors.neutral[400],
    backgroundColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  cancelButtonText: {
    color: colors.neutral[600],
  },
  submitButton: {
    flex: 1,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: colors.primary[50],
    borderWidth: 2,
    borderColor: colors.primary[200],
    padding: spacing.md,
    borderRadius: 16,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary[700],
    marginBottom: spacing.xs / 2,
  },
  infoText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[600],
    lineHeight: 20,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  loadingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
    minWidth: 200,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary[700],
    textAlign: 'center',
  },
  webDateInput: {
    backgroundColor: colors.primary[50],
    borderWidth: 2,
    borderColor: colors.primary[200],
    borderRadius: 12,
    padding: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.primary[700],
    fontWeight: typography.fontWeight.semibold as any,
  },
  webTimeInput: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold as any,
    color: colors.primary[700],
    textAlign: 'center' as const,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});
