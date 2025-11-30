import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Card } from '@/components/common';
import { colors, typography, spacing } from '@/theme';
import { useAuth, useVehicles, useInvitations, useParking, useTranslation } from '@/hooks';

export const DashboardScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { t } = useTranslation();
  const { vehicles, isLoading: loadingVehicles } = useVehicles();
  const {
    activeInvitations,
    pendingInvitations,
    isLoading: loadingInvitations,
  } = useInvitations();
  const {
    mySpots,
    activeSession,
    stats,
    isLoadingSpots,
    isLoadingStats,
  } = useParking();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    // React Query will automatically refetch all queries
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const isLoading = loadingVehicles || loadingInvitations || isLoadingSpots || isLoadingStats;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Blue Gradient Header with Version Badge */}
        <LinearGradient
        colors={[colors.primary[600], colors.primary[500], colors.primary[400]]}
        style={styles.gradientHeader}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerTop}>
          {user?.unitNumber && (
            <View style={styles.unitBadge}>
              <Text style={styles.unitText}>{t('profile.unit')} {user.unitNumber}</Text>
            </View>
          )}
        </View>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>{t('dashboard.hello')},</Text>
            <Text style={styles.userName}>{user?.firstName || user?.name || t('dashboard.resident')}</Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="car-sport" size={32} color="rgba(255,255,255,0.3)" />
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >

      {isLoading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
        </View>
      ) : (
        <>
          {/* My Spots de Parking */}
          <Card style={[styles.card, styles.cardWithParkingBorder]}>
            <View style={[styles.cardHeaderWithBg, styles.parkingHeader]}>
              <Text style={styles.cardTitleInHeader}>{t('dashboard.mySpots')}</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Parking' as never)}>
                <Text style={styles.seeAllInHeader}>{t('dashboard.viewAll')}</Text>
              </TouchableOpacity>
            </View>

            {mySpots.length > 0 ? (
              <View style={styles.spotsContainer}>
                {mySpots.slice(0, 2).map((spot) => (
                  <View key={spot.id} style={styles.spotItem}>
                    <View style={styles.spotInfo}>
                      <Text style={styles.spotNumber}>{spot.spot?.spotNumber || spot.spotNumber}</Text>
                      <Text style={styles.spotType}>
                        {spot.allocationType === 'PRIMARY' ? t('dashboard.primary') :
                         spot.allocationType === 'SECONDARY' ? t('dashboard.secondary') :
                         spot.allocationType === 'SHARED' ? t('dashboard.shared') : spot.allocationType}
                      </Text>
                    </View>
                    <View style={[
                      styles.statusBadge,
                      spot.spot?.isOccupied ? styles.statusOccupied : styles.statusAvailable
                    ]}>
                      <Text style={styles.statusText}>
                        {spot.spot?.isOccupied ? t('dashboard.occupied') : t('dashboard.available')}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>{t('dashboard.noAssignedSpots')}</Text>
            )}

            {activeSession && (
              <View style={styles.activeSessionBanner}>
                <Text style={styles.activeSessionText}>
                  ✓ {t('dashboard.activeSession')} {activeSession.parkingSpot?.spotNumber}
                </Text>
              </View>
            )}
          </Card>

          {/* Invitations Active */}
          <Card style={[styles.card, styles.cardWithInvitationsBorder]}>
            <View style={[styles.cardHeaderWithBg, styles.invitationsHeader]}>
              <Text style={styles.cardTitleInHeader}>{t('invitations.title')}</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Invitations' as never, { screen: 'InvitationsList' } as never)}>
                <Text style={styles.seeAllInHeader}>{t('dashboard.viewAll')}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{pendingInvitations.length}</Text>
                <Text style={styles.statLabel}>{t('invitations.pending')}</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{activeInvitations.length}</Text>
                <Text style={styles.statLabel}>{t('invitations.active')}</Text>
              </View>
            </View>

            {activeInvitations.length > 0 ? (
              <View style={styles.invitationsContainer}>
                {activeInvitations.slice(0, 2).map((invitation) => (
                  <TouchableOpacity
                    key={invitation.id}
                    style={styles.invitationItem}
                    onPress={() => navigation.navigate('Invitations' as never, { screen: 'InvitationDetails', params: { id: invitation.id } } as never)}
                  >
                    <View>
                      <Text style={styles.invitationName}>{invitation.visitorName}</Text>
                      <Text style={styles.invitationDate}>
                        {new Date(invitation.visitDate).toLocaleDateString('fr-FR')} • {invitation.visitTimeStart}
                      </Text>
                    </View>
                    <View style={styles.invitationStatusBadge}>
                      <Text style={styles.invitationStatusText}>{t('invitations.active')}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>{t('invitations.noActiveInvitations')}</Text>
            )}

            <TouchableOpacity
              style={styles.createButton}
              onPress={() => navigation.navigate('Invitations' as never, { screen: 'CreateInvitation' } as never)}
            >
              <Text style={styles.createButtonText}>+ {t('invitations.newInvitation')}</Text>
            </TouchableOpacity>
          </Card>

          {/* My Vehicles */}
          <Card style={[styles.card, styles.cardWithVehiclesBorder]}>
            <View style={[styles.cardHeaderWithBg, styles.vehiclesHeader]}>
              <Text style={styles.cardTitleInHeader}>{t('vehicles.title')}</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Vehicles' as never)}>
                <Text style={styles.seeAllInHeader}>{t('dashboard.viewAll')}</Text>
              </TouchableOpacity>
            </View>

            {vehicles.length > 0 ? (
              <View style={styles.vehiclesContainer}>
                {vehicles.slice(0, 2).map((vehicle) => (
                  <View key={vehicle.id} style={styles.vehicleItem}>
                    <View>
                      <Text style={styles.vehicleName}>
                        {vehicle.make} {vehicle.model}
                      </Text>
                      <Text style={styles.vehiclePlate}>{vehicle.plateNumber}</Text>
                    </View>
                    {vehicle.isPrimary && (
                      <View style={styles.primaryBadge}>
                        <Text style={styles.primaryText}>{t('vehicles.primary')}</Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>{t('dashboard.noRegisteredVehicles')}</Text>
            )}

            <TouchableOpacity
              style={styles.createButton}
              onPress={() => navigation.navigate('Vehicles' as never, { screen: 'AddVehicle' } as never)}
            >
              <Text style={styles.createButtonText}>{t('vehicles.addVehicle')}</Text>
            </TouchableOpacity>
          </Card>

          {/* Statistiques */}
          {stats && (
            <Card style={[styles.card, styles.cardWithStatsBorder]}>
              <View style={[styles.cardHeaderWithBg, styles.statsHeader]}>
                <Text style={styles.cardTitleInHeader}>{t('dashboard.thisMonth')}</Text>
              </View>
              <View style={styles.statsGrid}>
                <View style={styles.statBox}>
                  <Text style={styles.statBoxValue}>
                    {activeInvitations.length + pendingInvitations.length}
                  </Text>
                  <Text style={styles.statBoxLabel}>{t('invitations.title')}</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statBoxValue}>{vehicles.length}</Text>
                  <Text style={styles.statBoxLabel}>{t('vehicles.title')}</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statBoxValue}>{mySpots.length}</Text>
                  <Text style={styles.statBoxLabel}>{t('dashboard.spots')}</Text>
                </View>
              </View>
            </Card>
          )}
        </>
      )}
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerIcon: {
    opacity: 0.3,
  },
  greeting: {
    fontSize: typography.fontSize.base,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  userName: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#ffffff',
    marginTop: spacing.xs,
  },
  unitBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  unitText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing['4xl'],
  },
  card: {
    marginBottom: spacing.lg,
    overflow: 'hidden',
    borderWidth: 2,
  },
  cardWithParkingBorder: {
    borderColor: colors.primary[500],
  },
  cardWithInvitationsBorder: {
    borderColor: '#7c3aed',
  },
  cardWithVehiclesBorder: {
    borderColor: '#ea580c',
  },
  cardWithStatsBorder: {
    borderColor: '#2563eb',
  },
  cardHeaderWithBg: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    marginHorizontal: -spacing.lg,
    marginTop: -spacing.lg,
    marginBottom: spacing.md,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  parkingHeader: {
    backgroundColor: colors.primary[500],
  },
  invitationsHeader: {
    backgroundColor: '#7c3aed',
  },
  vehiclesHeader: {
    backgroundColor: '#ea580c',
  },
  statsHeader: {
    backgroundColor: '#2563eb',
  },
  cardTitleInHeader: {
    fontSize: typography.fontSize.lg,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.3,
  },
  seeAllInHeader: {
    fontSize: typography.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.95)',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  spotsContainer: {
    gap: spacing.sm,
  },
  spotItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.gray[50],
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  spotInfo: {
    flex: 1,
  },
  spotNumber: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  spotType: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
    marginTop: spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusOccupied: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  statusAvailable: {
    backgroundColor: '#dcfce7',
    borderWidth: 1,
    borderColor: '#86efac',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  activeSessionBanner: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.success[50],
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.success[500],
  },
  activeSessionText: {
    fontSize: typography.fontSize.sm,
    color: colors.success[700],
    fontWeight: typography.fontWeight.medium,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary[500],
  },
  statLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
    marginTop: spacing.xs,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.neutral[200],
  },
  invitationsContainer: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  invitationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.gray[50],
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  invitationName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  invitationDate: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
    marginTop: spacing.xs,
  },
  invitationStatusBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#86efac',
  },
  invitationStatusText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.success[700],
    letterSpacing: 0.5,
  },
  vehiclesContainer: {
    gap: spacing.sm,
  },
  vehicleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.gray[50],
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  vehicleName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  vehiclePlate: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
    marginTop: spacing.xs,
  },
  primaryBadge: {
    backgroundColor: colors.primary[100],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primary[300],
  },
  primaryText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary[700],
    letterSpacing: 0.5,
  },
  createButton: {
    marginTop: spacing.md,
    padding: 16,
    backgroundColor: colors.primary[50],
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.primary[200],
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  createButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary[600],
    letterSpacing: 0.5,
  },
  emptyText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  statBox: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.gray[50],
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  statBoxValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  statBoxLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[600],
    marginTop: spacing.xs,
  },
});
