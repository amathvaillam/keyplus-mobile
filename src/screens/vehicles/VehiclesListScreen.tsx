import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Card, Button } from '@/components/common';
import { colors, typography, spacing } from '@/theme';
import { useVehicles, useTranslation } from '@/hooks';
import { Vehicle } from '@/types/vehicle.types';

export const VehiclesListScreen = () => {
  const navigation = useNavigation();
  const {
    vehicles,
    isLoading,
    deleteVehicle,
    isDeleting,
    setPrimary,
    isSettingPrimary,
  } = useVehicles();

  const { t } = useTranslation();

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const handleDelete = (vehicle: Vehicle) => {
    showAlert(
      t('vehicles.deleteVehicle'),
      t('vehicles.deleteConfirmMessage', { vehicle: `${vehicle.make} ${vehicle.model} (${vehicle.plateNumber})` }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => {
            deleteVehicle(vehicle.id, {
              onSuccess: () => {
                showAlert(t('common.success'), t('vehicles.deleteSuccess'));
              },
              onError: (error: any) => {
                showAlert(t('common.error'), error?.message || t('vehicles.deleteError'));
              },
            });
          },
        },
      ]
    );
  };

  const handleSetPrimary = (vehicle: Vehicle) => {
    setPrimary(vehicle.id, {
      onSuccess: () => {
        showAlert(t('common.success'), t('vehicles.primarySet'));
      },
      onError: (error: any) => {
        showAlert(t('common.error'), error?.message || t('vehicles.setPrimaryError'));
      },
    });
  };

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'CAR': return '🚗';
      case 'MOTORCYCLE': return '🏍️';
      case 'SUV': return '🚙';
      case 'VAN': return '🚐';
      case 'TRUCK': return '🚚';
      default: return '🚗';
    }
  };

  const getVehicleTypeLabel = (type: string) => {
    switch (type) {
      case 'CAR': return 'Car';
      case 'MOTORCYCLE': return 'Motorcyclercycle';
      case 'SUV': return 'SUV';
      case 'VAN': return 'Van';
      case 'TRUCK': return 'Truck';
      default: return type;
    }
  };

  const renderVehicleItem = ({ item }: { item: Vehicle }) => (
    <Card style={styles.vehicleCard}>
      <View style={styles.cardHeaderWithBg}>
        <View style={styles.headerLeft}>
          <Text style={styles.vehicleIcon}>{getVehicleIcon(item.type)}</Text>
          <Text style={styles.cardTitleInHeader}>
            {item.make} {item.model}
          </Text>
        </View>
        {item.isPrimary && (
          <View style={styles.primaryBadgeInHeader}>
            <Ionicons name="star" size={12} color="#ffffff" />
            <Text style={styles.primaryTextInHeader}>Primary</Text>
          </View>
        )}
      </View>

      <View style={styles.vehicleContent}>
        <View style={styles.detailRow}>
          <Ionicons name="car-outline" size={16} color={colors.neutral[500]} />
          <Text style={styles.vehicleDetails}>{item.plateNumber}</Text>
        </View>

        {item.year && (
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={16} color={colors.neutral[500]} />
            <Text style={styles.vehicleDetails}>{item.year}</Text>
          </View>
        )}

        {item.color && (
          <View style={styles.detailRow}>
            <Ionicons name="color-palette-outline" size={16} color={colors.neutral[500]} />
            <Text style={styles.vehicleDetails}>{item.color}</Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <Ionicons name="apps-outline" size={16} color={colors.neutral[500]} />
          <Text style={styles.vehicleTypeText}>{getVehicleTypeLabel(item.type)}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        {!item.isPrimary && (
          <TouchableOpacity
            style={styles.primaryActionButton}
            onPress={() => handleSetPrimary(item)}
            disabled={isSettingPrimary}
          >
            <Ionicons name="star-outline" size={16} color={colors.primary[700]} />
            <Text style={styles.primaryActionText}>Set as primary</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => navigation.navigate('VehicleDetails' as never, { id: item.id } as never)}
        >
          <Ionicons name="create-outline" size={16} color={colors.primary[700]} />
          <Text style={[styles.actionText, styles.editText]}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDelete(item)}
          disabled={isDeleting}
        >
          <Ionicons name="trash-outline" size={16} color="#dc2626" />
          <Text style={[styles.actionText, styles.deleteText]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary[500]} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Blue Gradient Header with Version Badge */}
        <LinearGradient
        colors={[colors.primary[600], colors.primary[500], colors.primary[400]]}
        style={styles.gradientHeader}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.title}>My Vehicles</Text>
            <Text style={styles.subtitle}>
              {vehicles.length} véhicule{vehicles.length > 1 ? 's' : ''} enregistré{vehicles.length > 1 ? 's' : ''}
            </Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="car-sport" size={40} color="rgba(255,255,255,0.3)" />
          </View>
        </View>
      </LinearGradient>

      <FlatList
        data={vehicles}
        renderItem={renderVehicleItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No vehicles</Text>
            <Text style={styles.emptyText}>
              Add your first vehicle to get started
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />

      <View style={styles.footer}>
        <Button
          title="+ Add Vehicle"
          onPress={() => navigation.navigate('AddVehicle' as never)}
          fullWidth
          size="lg"
        />
      </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  headerIcon: {
    opacity: 0.3,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#ffffff',
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: spacing.xs,
    fontWeight: '500',
  },
  listContent: {
    padding: spacing.lg,
  },
  vehicleCard: {
    marginBottom: spacing.md,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.primary[500],
    overflow: 'hidden',
  },
  cardHeaderWithBg: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    backgroundColor: colors.primary[500],
    marginHorizontal: -spacing.lg,
    marginTop: -spacing.lg,
    marginBottom: spacing.md,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  vehicleIcon: {
    fontSize: 24,
  },
  cardTitleInHeader: {
    fontSize: typography.fontSize.lg,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.3,
    flex: 1,
  },
  primaryBadgeInHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  primaryTextInHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  vehicleContent: {
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  vehicleDetails: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[700],
    fontWeight: '500',
  },
  vehicleTypeText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[700],
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.neutral[100],
  },
  primaryActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.primary[50],
    borderWidth: 2,
    borderColor: colors.primary[200],
  },
  primaryActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary[700],
    letterSpacing: 0.2,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.neutral[100],
    borderWidth: 2,
    borderColor: colors.neutral[200],
  },
  actionText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.neutral[700],
    letterSpacing: 0.2,
  },
  editButton: {
    backgroundColor: colors.primary[50],
    borderColor: colors.primary[200],
  },
  editText: {
    color: colors.primary[700],
  },
  deleteButton: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  deleteText: {
    color: '#dc2626',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing['4xl'],
  },
  emptyTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[600],
    textAlign: 'center',
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.neutral[200],
    backgroundColor: colors.background.primary,
  },
});
