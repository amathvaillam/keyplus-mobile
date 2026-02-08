import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Button, Input, Card } from '@/components/common';
import { colors, typography, spacing } from '@/theme';
import { useVehicles, useTranslation } from '@/hooks';
import { VehicleType, CreateVehicleRequest } from '@/types/vehicle.types';

const VEHICLE_TYPES = [
  { label: 'Car', value: VehicleType.CAR, icon: '🚗' },
  { label: 'Motorcyclercycle', value: VehicleType.MOTORCYCLE, icon: '🏍️' },
  { label: 'SUV', value: VehicleType.SUV, icon: '🚙' },
  { label: 'Van', value: VehicleType.VAN, icon: '🚐' },
  { label: 'Truck', value: VehicleType.TRUCK, icon: '🚚' },
];

export const AddVehicleScreen = () => {
  const navigation = useNavigation();
  const { createVehicleAsync, isCreating } = useVehicles();
  const { t } = useTranslation();

  const [formData, setFormData] = useState<CreateVehicleRequest>({
    make: '',
    model: '',
    plateNumber: '',
    type: VehicleType.CAR,
    year: undefined,
    color: '',
    isPrimary: false,
  });

  const [isTemporary, setIsTemporary] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.make.trim()) {
      newErrors.make = 'La marque est requise';
    }

    if (!formData.model.trim()) {
      newErrors.model = 'Le modèle est requis';
    }

    if (!formData.plateNumber.trim()) {
      newErrors.plateNumber = 'La plaque d\'immatriculation est requise';
    } else if (formData.plateNumber.length < 3) {
      newErrors.plateNumber = 'Format de plaque invalide';
    }

    if (formData.year) {
      const currentYear = new Date().getFullYear();
      if (formData.year < 1900 || formData.year > currentYear + 1) {
        newErrors.year = `L'année doit être entre 1900 et ${currentYear + 1}`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      showAlert(
        t('vehicles.validationError'),
        t('vehicles.correctErrors'),
        [{ text: t('common.ok') }]
      );
      return;
    }

    try {
      await createVehicleAsync(formData);

      // Success - Afficher message et retourner
      showAlert(
        t('vehicles.addSuccess'),
        t('vehicles.addSuccessMessage', { vehicle: `${formData.make} ${formData.model}` }),
        [
          {
            text: t('common.ok'),
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      // Error - Afficher message détaillé
      const errorMessage = error?.message || error?.error || t('vehicles.addError');

      showAlert(
        t('common.error'),
        errorMessage,
        [{ text: t('common.ok') }]
      );
    }
  };

  const updateField = (field: keyof CreateVehicleRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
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
          end={{ x: 0, y: 1 }}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#ffffff" />
            </TouchableOpacity>
            <Text style={styles.title}>Ajouter un Véhicule</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Loading indicator */}
          {isCreating && (
            <View style={styles.loadingOverlay}>
              <View style={styles.loadingCard}>
                <ActivityIndicator size="large" color={colors.primary[500]} />
                <Text style={styles.loadingText}>Ajout du véhicule en cours...</Text>
              </View>
            </View>
          )}

          {/* Informations du véhicule */}
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Informations du véhicule</Text>

            <Input
              label="Marque *"
              placeholder="ex: Toyota, Renault, BMW..."
              value={formData.make}
              onChangeText={(text) => updateField('make', text)}
              error={errors.make}
              autoCapitalize="words"
              editable={!isCreating}
            />

            <Input
              label="Modèle *"
              placeholder="ex: Corolla, Clio, Serie 3..."
              value={formData.model}
              onChangeText={(text) => updateField('model', text)}
              error={errors.model}
              autoCapitalize="words"
              editable={!isCreating}
            />

            <Input
              label="Plaque d'immatriculation *"
              placeholder="ex: AB-123-CD"
              value={formData.plateNumber}
              onChangeText={(text) => updateField('plateNumber', text.toUpperCase())}
              error={errors.plateNumber}
              autoCapitalize="characters"
              editable={!isCreating}
            />
          </Card>

          {/* Détails supplémentaires */}
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Détails supplémentaires</Text>

            <Input
              label="Année"
              placeholder="ex: 2020"
              value={formData.year?.toString() || ''}
              onChangeText={(text) => {
                const year = text ? parseInt(text, 10) : undefined;
                updateField('year', year);
              }}
              error={errors.year}
              keyboardType="numeric"
              maxLength={4}
              editable={!isCreating}
            />

            <Input
              label="Couleur"
              placeholder="ex: Noir, Blanc, Rouge..."
              value={formData.color}
              onChangeText={(text) => updateField('color', text)}
              autoCapitalize="words"
              editable={!isCreating}
            />
          </Card>

          {/* Type de véhicule */}
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Type de véhicule</Text>
            <View style={styles.typeButtons}>
              {VEHICLE_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.typeButton,
                    formData.type === type.value && styles.typeButtonActive,
                  ]}
                  onPress={() => updateField('type', type.value)}
                >
                  <Text style={styles.typeIcon}>{type.icon}</Text>
                  <Text
                    style={[
                      styles.typeButtonText,
                      formData.type === type.value && styles.typeButtonTextActive,
                    ]}
                  >
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card>

          {/* Temporary Vehicle Toggle */}
          <Card style={styles.card}>
            <View style={styles.temporaryRow}>
              <View style={styles.temporaryInfo}>
                <Text style={styles.sectionTitle}>{t('vehicles.temporaryVehicle')}</Text>
                <Text style={styles.temporaryDesc}>{t('vehicles.temporaryVehicleDesc')}</Text>
              </View>
              <Switch
                value={isTemporary}
                onValueChange={setIsTemporary}
                trackColor={{ false: colors.neutral[300], true: colors.primary[400] }}
                thumbColor={isTemporary ? colors.primary[600] : colors.neutral[100]}
                disabled={isCreating}
              />
            </View>
          </Card>

          {/* Info box */}
          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={20} color={colors.primary[600]} />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Information</Text>
              <Text style={styles.infoText}>
                Votre véhicule sera enregistré et associé à votre compte pour gérer vos places de parking.
              </Text>
            </View>
          </View>

          {/* Footer buttons */}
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
              title={isCreating ? 'Ajout en cours...' : 'Ajouter le Véhicule'}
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
  typeButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.neutral[300],
    backgroundColor: colors.background.primary,
    gap: spacing.xs,
  },
  typeButtonActive: {
    borderColor: colors.primary[500],
    backgroundColor: colors.primary[50],
    shadowColor: colors.primary[500],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  typeIcon: {
    fontSize: 18,
  },
  typeButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.neutral[700],
  },
  typeButtonTextActive: {
    color: colors.primary[700],
    fontWeight: typography.fontWeight.bold,
  },
  temporaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  temporaryInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  temporaryDesc: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    marginTop: 2,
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
