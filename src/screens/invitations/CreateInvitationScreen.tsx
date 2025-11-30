import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Input, Button, Card } from '@/components/common';
import { colors, typography, spacing } from '@/theme';
import { useInvitations } from '@/hooks';
import DateTimePicker from '@react-native-community/datetimepicker';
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
  visitDate: Date;
  visitTimeStart: string;
  visitTimeEnd: string;
  expectedDuration: string;
  notes: string;
}

export const CreateInvitationScreen = () => {
  const navigation = useNavigation();
  const { createInvitationAsync, isCreating } = useInvitations();

  // Form state
  const [formData, setFormData] = useState<FormData>({
    visitorName: '',
    phone: '',
    email: '',
    plateNumber: '',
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
      newErrors.visitDate = 'La date doit être aujourd\'hui ou dans le futur';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert(
        '❌ Error de validation',
        'Please correct the errors in the form before continuing.',
        [{ text: 'OK' }]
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
        expectedArrival: expectedArrival,
        expectedDuration: parseInt(formData.expectedDuration) || 4,
        notes: sanitizedNotes,
      });

      // Success - Afficher message et retourner
      Alert.alert(
        '✅ Invitation created',
        `${formData.visitorName} was invited successfully!`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      // Error - Afficher message détaillé
      const errorMessage = error?.message || error?.error || 'An error occurred lors de la création de l\'invitation';

      Alert.alert(
        '❌ Error',
        errorMessage,
        [{ text: 'OK' }]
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Green Gradient Header */}
        <LinearGradient
          colors={[colors.primary[600], colors.primary[500], colors.primary[400]]}
          style={styles.gradientHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#ffffff" />
            </TouchableOpacity>
            <Text style={styles.title}>New Invitation</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Loading indicator */}
          {isCreating && (
            <View style={styles.loadingOverlay}>
              <View style={styles.loadingCard}>
                <ActivityIndicator size="large" color={colors.primary[500]} />
                <Text style={styles.loadingText}>Creating invitation...</Text>
              </View>
            </View>
          )}

          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Visitor information</Text>

        <Input
          label="Visitor name *"
          value={formData.visitorName}
          onChangeText={(text) => setFormData({ ...formData, visitorName: text })}
          placeholder="Jean Dupont"
          error={errors.visitorName}
          autoCapitalize="words"
          editable={!isCreating}
        />

        <Input
          label="Phone *"
          value={formData.phone}
          onChangeText={(text) => setFormData({ ...formData, phone: text })}
          placeholder="+33 6 12 34 56 78"
          error={errors.phone}
          keyboardType="phone-pad"
          editable={!isCreating}
        />

        <Input
          label="Email (optional)"
          value={formData.email}
          onChangeText={(text) => setFormData({ ...formData, email: text })}
          placeholder="jean.dupont@example.com"
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isCreating}
        />

        <Input
          label="License plate (optional)"
          value={formData.plateNumber}
          onChangeText={(text) => setFormData({ ...formData, plateNumber: text.toUpperCase() })}
          placeholder="AB-123-CD"
          error={errors.plateNumber}
          autoCapitalize="characters"
          editable={!isCreating}
        />
          </Card>

          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Visit date and time</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Visit date *</Text>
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

        {showDatePicker && (
          <DateTimePicker
            value={formData.visitDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
            minimumDate={new Date()}
          />
        )}

        <View style={styles.timeRow}>
          <View style={styles.timeInput}>
            <Text style={styles.label}>Start time *</Text>
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => setShowStartTimePicker(true)}
              disabled={isCreating}
            >
              <Text style={styles.timeButtonText}>{formData.visitTimeStart}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.timeInput}>
            <Text style={styles.label}>End time *</Text>
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => setShowEndTimePicker(true)}
              disabled={isCreating}
            >
              <Text style={styles.timeButtonText}>{formData.visitTimeEnd}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {showStartTimePicker && (
          <DateTimePicker
            value={new Date(`2000-01-01T${formData.visitTimeStart}`)}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onStartTimeChange}
            is24Hour={true}
          />
        )}

        {showEndTimePicker && (
          <DateTimePicker
            value={new Date(`2000-01-01T${formData.visitTimeEnd}`)}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onEndTimeChange}
            is24Hour={true}
          />
        )}

        <Input
          label="Allowed duration (hours) *"
          value={formData.expectedDuration}
          onChangeText={(text) => setFormData({ ...formData, expectedDuration: text })}
          placeholder="4"
          error={errors.expectedDuration}
          keyboardType="numeric"
          editable={!isCreating}
        />
          </Card>

          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Additional information</Text>

        <Input
          label="Notes (optional)"
          value={formData.notes}
          onChangeText={(text) => setFormData({ ...formData, notes: text })}
          placeholder="Informations additionnelles..."
          multiline
          numberOfLines={4}
          style={styles.notesInput}
          editable={!isCreating}
        />
          </Card>

          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={20} color={colors.primary[600]} />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Information</Text>
              <Text style={styles.infoText}>
                The visitor will receive an access code by SMS to enter the residence.
              </Text>
            </View>
          </View>

          <View style={styles.footer}>
        <Button
          title="Cancel"
          onPress={() => navigation.goBack()}
          variant="outline"
          style={[styles.cancelButton, styles.cancelButtonStyle]}
          textStyle={styles.cancelButtonText}
          disabled={isCreating}
        />
        <Button
          title={isCreating ? 'Création en cours...' : 'Créer l\'invitation'}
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
    backgroundColor: colors.primary[500],
  },
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  gradientHeader: {
    paddingTop: 50,
    paddingBottom: 24,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: colors.primary[900],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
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
});
