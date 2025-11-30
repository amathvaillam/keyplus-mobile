import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useAuth } from '@/hooks';

export const UnitInfoScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();

  // Données fictives pour l'exemple - à remplacer par vraies données
  const unitDetails = {
    number: user?.unitNumber || 'Non assignée',
    floor: user?.unit?.floor || 'N/A',
    section: user?.unit?.section || 'N/A',
    size: user?.unit?.size ? `${user.unit.size} m²` : 'N/A',
    bedrooms: user?.unit?.bedrooms || 'N/A',
    type: user?.unit?.type === 'APARTMENT' ? 'Appartement' : user?.unit?.type || 'N/A',
    status: user?.unit?.status === 'OCCUPIED' ? 'Occupied' : 'Available',
    maxOccupants: user?.unit?.maxOccupants || 'N/A',
  };

  const residenceInfo = {
    name: user?.organization?.name || 'Non assignée',
    address: user?.organization?.address || 'N/A',
    totalUnits: user?.organization?.totalUnits || 'N/A',
    type: user?.organization?.type === 'RESIDENTIAL' ? 'Residentiel' : user?.organization?.type || 'N/A',
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header épuré */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My unit</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Unit Badge */}
          <View style={styles.unitBadgeSection}>
            <LinearGradient
              colors={[colors.primary[400], colors.primary[600]]}
              style={styles.unitBadge}
            >
              <Ionicons name="home" size={48} color="#ffffff" />
              <Text style={styles.unitNumber}>{unitDetails.number}</Text>
              <Text style={styles.unitType}>{unitDetails.type}</Text>
            </LinearGradient>
          </View>

          {/* Section Détails de l'unité */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="information-circle" size={20} color={colors.primary[500]} />
              <Text style={styles.sectionTitle}>Détails de l'unité</Text>
            </View>

            <View style={styles.card}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Numéro d'appartement</Text>
                <Text style={styles.fieldValue}>{unitDetails.number}</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Étage</Text>
                <Text style={styles.fieldValue}>{unitDetails.floor}</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Section</Text>
                <Text style={styles.fieldValue}>{unitDetails.section}</Text>
              </View>
            </View>
          </View>

          {/* Section Résidence */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="business" size={20} color={colors.primary[500]} />
              <Text style={styles.sectionTitle}>Résidence</Text>
            </View>

            <View style={styles.card}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Nom</Text>
                <Text style={styles.fieldValue}>{residenceInfo.name}</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Adresse</Text>
                <Text style={styles.fieldValue}>{residenceInfo.address}</Text>
              </View>
            </View>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[100],
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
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
  unitBadgeSection: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  unitBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    borderRadius: 16,
    minWidth: 200,
  },
  unitNumber: {
    fontSize: 48,
    fontWeight: typography.fontWeight.bold,
    color: '#ffffff',
    marginTop: spacing.md,
  },
  unitType: {
    fontSize: typography.fontSize.base,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: spacing.xs,
    fontWeight: '500',
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginLeft: spacing.sm,
    letterSpacing: 0.3,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  fieldGroup: {
    paddingVertical: spacing.sm,
  },
  fieldLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  fieldValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: colors.neutral[100],
    marginVertical: spacing.sm,
  },
  bottomSpacer: {
    height: spacing.xl,
  },
});
