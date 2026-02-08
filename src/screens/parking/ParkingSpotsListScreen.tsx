import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  SafeAreaView,
  Animated,
  Dimensions,
} from 'react-native';
import { USE_NATIVE_DRIVER } from '@/utils/animation';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useParking } from '@/hooks';
import { ParkingSpotType, ParkingSpotStatus } from '@/types/parking.types';

const { width } = Dimensions.get('window');

export const ParkingSpotsListScreen = () => {
  const navigation = useNavigation();
  const { mySpots: rawSpots, activeSession, isLoadingSpots, dataUpdatedAt } = useParking();

  // Use state to force re-render when data changes
  const [mySpots, setMySpots] = React.useState<any[]>([]);

  // Transform allocations to spot format for compatibility
  React.useEffect(() => {
    console.log('🔄 ParkingSpotsListScreen: Transforming rawSpots to mySpots');
    console.log('   Raw spots count:', rawSpots.length);
    console.log('   dataUpdatedAt:', dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : 'N/A');

    const transformed = rawSpots.map((allocation: any) => {
      const spot = {
        id: allocation.spot?.id || allocation.id,  // ✅ Use spot ID, not allocation ID
        allocationId: allocation.id,
        spotNumber: allocation.spot?.spotNumber || '',
        type: allocation.spot?.type || ParkingSpotType.RESIDENT,
        status: allocation.spot?.isOccupied ? ParkingSpotStatus.OCCUPIED : ParkingSpotStatus.AVAILABLE,
        floor: allocation.spot?.level || '',
        section: allocation.spot?.section || '',
        assignedToUnit: allocation.spot?.unit?.unitNumber || allocation.spot?.assignedToUnit,
        allocationType: allocation.allocationType
      };

      // Log TEST-SHARED-1 specifically
      if (spot.spotNumber === 'TEST-SHARED-1') {
        console.log(`   🎯 TEST-SHARED-1 status: ${spot.status} (isOccupied: ${allocation.spot?.isOccupied})`);
      }

      return spot;
    });

    console.log('   Transformed spots count:', transformed.length);

    // Log final TEST-SHARED-1 status
    const finalTestShared = transformed.find(s => s.spotNumber === 'TEST-SHARED-1');
    if (finalTestShared) {
      console.log(`   ✅ FINAL TEST-SHARED-1 in mySpots: ${finalTestShared.status}`);
    }

    console.log('   🔄 Setting mySpots state with transformed data');
    setMySpots(transformed);
  }, [rawSpots, dataUpdatedAt]);

  const [refreshing, setRefreshing] = React.useState(false);


  // Animations for futuristic effects
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Rotating orbital circles
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 30000,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    ).start();

    // Pulsing animation for active session
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    ).start();

    // Glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    ).start();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const getTypeIcon = (type: ParkingSpotType) => {
    switch (type) {
      case ParkingSpotType.RESIDENT:
        return 'home';
      case ParkingSpotType.VISITOR:
        return 'people';
      case ParkingSpotType.RESERVED:
        return 'lock-closed';
      case ParkingSpotType.HANDICAPPED:
        return 'accessibility';
      case ParkingSpotType.ELECTRIC:
        return 'flash';
      default:
        return 'car';
    }
  };

  const getTypeLabel = (type: ParkingSpotType) => {
    switch (type) {
      case ParkingSpotType.RESIDENT:
        return 'Resident';
      case ParkingSpotType.VISITOR:
        return 'Visiteur';
      case ParkingSpotType.RESERVED:
        return 'Réservée';
      case ParkingSpotType.HANDICAPPED:
        return 'Handicapé';
      case ParkingSpotType.ELECTRIC:
        return 'Électrique';
      default:
        return type;
    }
  };

  const getStatusColor = (status: ParkingSpotStatus) => {
    switch (status) {
      case ParkingSpotStatus.AVAILABLE:
        return '#10b981'; // Green
      case ParkingSpotStatus.OCCUPIED:
        return '#ef4444'; // Red
      case ParkingSpotStatus.RESERVED:
        return '#f59e0b'; // Orange
      case ParkingSpotStatus.MAINTENANCE:
        return '#6b7280'; // Gray
      default:
        return '#6b7280';
    }
  };

  const getStatusLabel = (status: ParkingSpotStatus) => {
    switch (status) {
      case ParkingSpotStatus.AVAILABLE:
        return 'Available';
      case ParkingSpotStatus.OCCUPIED:
        return 'Occupied';
      case ParkingSpotStatus.RESERVED:
        return 'Réservée';
      case ParkingSpotStatus.MAINTENANCE:
        return 'Maintenance';
      default:
        return status;
    }
  };

  const getCardGradientColors = (status: ParkingSpotStatus) => {
    switch (status) {
      case ParkingSpotStatus.OCCUPIED:
        return ['#ef444415', '#ef444425', '#ef444415']; // Red gradient for occupied
      case ParkingSpotStatus.RESERVED:
        return ['#f59e0b15', '#f59e0b25', '#f59e0b15']; // Orange gradient for reserved
      default:
        return ['#0A0E2715', '#1A1B3D25', '#0A0E2715']; // Default dark gradient
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Cosmic Background */}
        <View style={styles.cosmicBackground}>
          <Animated.View
            style={[
              styles.orbitalRing1,
              {
                transform: [{ rotate: spin }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.orbitalRing2,
              {
                transform: [
                  {
                    rotate: rotateAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['360deg', '0deg'],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>

        {/* Futuristic Header */}
        <LinearGradient
          colors={['#0A0E27', '#1A1B3D', '#0F1629']}
          style={styles.spatialHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          {/* Grid overlay */}
          <View style={styles.headerGrid}>
            {[...Array(3)].map((_, i) => (
              <View key={`hg-${i}`} style={[styles.headerGridLine, { top: i * 35 }]} />
            ))}
          </View>

          <View style={styles.headerContent}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <LinearGradient
                colors={['#10b98120', '#10b98130', '#10b98120']}
                style={styles.backButtonGradient}
              >
                <Ionicons name="arrow-back" size={20} color="#10b981" />
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.headerTextContainer}>
              <Text style={styles.missionCode}>PARKING MATRIX</Text>
              <View style={styles.titleRow}>
                <Text style={styles.headerTitle}>◢ MES PLACES ◣</Text>
              </View>
              <View style={styles.countBadge}>
                <View style={styles.countDot} />
                <Text style={styles.countText}>
                  {mySpots.length} PLACE{mySpots.length > 1 ? 'S' : ''} ACTIVE{mySpots.length > 1 ? 'S' : ''}
                </Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#10b981"
              colors={['#10b981']}
            />
          }
        >
          {isLoadingSpots && !refreshing ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#10b981" />
              <Text style={styles.loadingText}>Scanning parking matrix...</Text>
            </View>
          ) : (
            <>
              {/* Active Session Banner - Futuristic */}
              {activeSession && (
                <Animated.View
                  style={[
                    styles.activeSessionCard,
                    {
                      transform: [{ scale: pulseAnim }],
                    },
                  ]}
                >
                  <LinearGradient
                    colors={['#10b98115', '#10b98125', '#10b98115']}
                    style={styles.activeSessionGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    {/* Scan line effect */}
                    <View style={styles.sessionScanLine} />

                    <View style={styles.activeSessionHeader}>
                      <Animated.View
                        style={[
                          styles.pulsingDot,
                          {
                            opacity: glowAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0.5, 1],
                            }),
                          },
                        ]}
                      />
                      <Text style={styles.activeSessionTitle}>● SESSION ACTIVE</Text>
                    </View>

                    <View style={styles.sessionDetails}>
                      <View style={styles.sessionRow}>
                        <Text style={styles.sessionLabel}>SPOT ID:</Text>
                        <Text style={styles.sessionValue}>
                          {activeSession.parkingSpot?.spotNumber}
                        </Text>
                      </View>
                      <View style={styles.sessionRow}>
                        <Text style={styles.sessionLabel}>DEPUIS:</Text>
                        <Text style={styles.sessionValue}>
                          {new Date(activeSession.startTime).toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Text>
                      </View>
                    </View>

                    {/* Corner accents */}
                    <View style={styles.sessionCornerTL} />
                    <View style={styles.sessionCornerBR} />
                  </LinearGradient>
                </Animated.View>
              )}

              {/* Parking Spots Grid */}
              {mySpots.length > 0 ? (
                <View style={styles.spotsGrid}>
                  {mySpots.map((spot, index) => {
                    const spotKey = `${spot.id}-${spot.status}-${dataUpdatedAt}`;
                    return (
                    <TouchableOpacity
                      key={spotKey}
                      onPress={() =>
                        navigation.navigate('ParkingSpotDetails' as never, {
                          id: spot.spotId || spot.spot?.id || spot.id,
                          spotData: {
                            id: spot.spotId || spot.spot?.id || spot.id,
                            spotNumber: spot.spotNumber || spot.spot?.spotNumber,
                            type: spot.type || spot.spot?.type,
                            status: spot.status,
                            floor: spot.floor || spot.spot?.level,
                            section: spot.section || spot.spot?.section,
                            assignedToUnit: spot.assignedToUnit,
                            allocationType: spot.allocationType,
                          },
                        } as never)
                      }
                      activeOpacity={0.9}
                    >
                      <View style={[
                        styles.spotCard,
                        { borderColor: `${getStatusColor(spot.status)}30` }
                      ]}>
                        <LinearGradient
                          colors={getCardGradientColors(spot.status)}
                          style={styles.spotCardGradient}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                        >
                          {/* Grid pattern background */}
                          <View style={styles.cardGridOverlay}>
                            {[...Array(3)].map((_, i) => (
                              <View
                                key={`cgrid-${i}`}
                                style={[styles.cardGridLine, { top: i * 40, backgroundColor: getStatusColor(spot.status) }]}
                              />
                            ))}
                          </View>

                          {/* Header with status and spot number */}
                          <View style={styles.spotHeader}>
                            {/* Status indicator at top */}
                            <View
                              style={[
                                styles.statusIndicator,
                                { backgroundColor: `${getStatusColor(spot.status)}20` },
                              ]}
                            >
                              <View
                                style={[
                                  styles.statusDot,
                                  { backgroundColor: getStatusColor(spot.status) },
                                ]}
                              />
                              <Text
                                style={[
                                  styles.statusText,
                                  { color: getStatusColor(spot.status) },
                                ]}
                              >
                                {getStatusLabel(spot.status).toUpperCase()}
                              </Text>
                            </View>

                            {/* Spot number and type below */}
                            <View style={styles.spotNumberSection}>
                              <View style={[styles.spotNumberBox, { borderColor: `${getStatusColor(spot.status)}50` }]}>
                                <LinearGradient
                                  colors={[`${getStatusColor(spot.status)}20`, `${getStatusColor(spot.status)}30`, `${getStatusColor(spot.status)}20`]}
                                  style={styles.spotNumberGradient}
                                >
                                  <Text style={[styles.spotNumberLabel, { color: `${getStatusColor(spot.status)}80` }]}>SPOT</Text>
                                  <Text style={[styles.spotNumber, { color: getStatusColor(spot.status) }]}>{spot.spotNumber}</Text>
                                </LinearGradient>
                              </View>

                              {/* Type icon badge */}
                              <View style={[styles.typeIconBadge, { borderColor: `${getStatusColor(spot.status)}30` }]}>
                                <LinearGradient
                                  colors={[`${getStatusColor(spot.status)}15`, `${getStatusColor(spot.status)}25`]}
                                  style={styles.typeIconGradient}
                                >
                                  <Ionicons
                                    name={getTypeIcon(spot.type)}
                                    size={18}
                                    color={getStatusColor(spot.status)}
                                  />
                                </LinearGradient>
                              </View>
                            </View>
                          </View>

                          {/* Divider line */}
                          <View style={styles.dividerContainer}>
                            <View style={[styles.dividerLine, { backgroundColor: `${getStatusColor(spot.status)}20` }]} />
                          </View>

                          {/* Spot Information */}
                          <View style={styles.spotInfo}>
                            <View style={styles.infoDataRow}>
                              <View style={styles.infoItem}>
                                <Text style={styles.infoLabel}>TYPE</Text>
                                <View style={styles.infoValueContainer}>
                                  <Text style={styles.infoValue}>
                                    {getTypeLabel(spot.type)}
                                  </Text>
                                </View>
                              </View>

                              {spot.floor && (
                                <View style={styles.infoItem}>
                                  <Text style={styles.infoLabel}>ÉTAGE</Text>
                                  <View style={styles.infoValueContainer}>
                                    <Ionicons name="layers" size={14} color={getStatusColor(spot.status)} />
                                    <Text style={styles.infoValue}>{spot.floor}</Text>
                                  </View>
                                </View>
                              )}

                              {spot.section && (
                                <View style={styles.infoItem}>
                                  <Text style={styles.infoLabel}>SECTION</Text>
                                  <View style={styles.infoValueContainer}>
                                    <Ionicons name="location" size={14} color={getStatusColor(spot.status)} />
                                    <Text style={styles.infoValue}>{spot.section}</Text>
                                  </View>
                                </View>
                              )}
                            </View>
                          </View>

                          {/* Access indicator */}
                          <View style={styles.accessFooter}>
                            <Ionicons name="qr-code" size={16} color={getStatusColor(spot.status)} />
                            <Text style={[styles.accessText, { color: getStatusColor(spot.status) }]}>TAP TO ACCESS</Text>
                            <Ionicons name="chevron-forward" size={16} color={getStatusColor(spot.status)} />
                          </View>

                          {/* Corner decorations */}
                          <View style={[styles.cardCornerTL, { borderColor: getStatusColor(spot.status) }]} />
                          <View style={[styles.cardCornerTR, { borderColor: getStatusColor(spot.status) }]} />
                          <View style={[styles.cardCornerBL, { borderColor: getStatusColor(spot.status) }]} />
                          <View style={[styles.cardCornerBR, { borderColor: getStatusColor(spot.status) }]} />
                        </LinearGradient>
                      </View>
                    </TouchableOpacity>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <LinearGradient
                    colors={['#0A0E2715', '#1A1B3D25', '#0A0E2715']}
                    style={styles.emptyStateGradient}
                  >
                    <View style={styles.emptyIconContainer}>
                      <LinearGradient
                        colors={['#10b98115', '#10b98125']}
                        style={styles.emptyIconGradient}
                      >
                        <Ionicons name="car-outline" size={64} color="#10b981" />
                      </LinearGradient>
                    </View>
                    <Text style={styles.emptyTitle}>NO PARKING SPOTS ASSIGNED</Text>
                    <Text style={styles.emptyText}>
                      Vous n'avez aucune place de parking assignée pour le moment.
                    </Text>
                    <View style={styles.emptyDecoration}>
                      <View style={styles.emptyLine} />
                    </View>
                  </LinearGradient>
                </View>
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
    backgroundColor: '#050815',
  },
  container: {
    flex: 1,
    backgroundColor: '#050815',
  },

  // ========== COSMIC BACKGROUND ==========
  cosmicBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  orbitalRing1: {
    position: 'absolute',
    top: -300,
    right: -200,
    width: 600,
    height: 600,
    borderRadius: 300,
    borderWidth: 1,
    borderColor: '#10b98120',
    borderStyle: 'dashed',
  },
  orbitalRing2: {
    position: 'absolute',
    top: -250,
    right: -150,
    width: 500,
    height: 500,
    borderRadius: 250,
    borderWidth: 1,
    borderColor: '#10b98110',
  },

  // ========== FUTURISTIC HEADER ==========
  spatialHeader: {
    paddingTop: 60,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    position: 'relative',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerGrid: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    height: 110,
    opacity: 0.15,
  },
  headerGridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#10b981',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    zIndex: 10,
  },
  backButton: {
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98150',
    marginRight: spacing.md,
  },
  backButtonGradient: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  missionCode: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10b98170',
    letterSpacing: 2,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  titleRow: {
    marginBottom: spacing.sm,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10b98115',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10b98130',
    alignSelf: 'flex-start',
  },
  countDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
    marginRight: spacing.sm,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  countText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10b981',
    letterSpacing: 1,
  },

  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },

  // ========== LOADING STATE ==========
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing['4xl'],
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 12,
    fontWeight: '600',
    color: '#10b981',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },

  // ========== ACTIVE SESSION CARD ==========
  activeSessionCard: {
    marginBottom: spacing.xl,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98150',
  },
  activeSessionGradient: {
    padding: spacing.lg,
    position: 'relative',
  },
  sessionScanLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#10b981',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  activeSessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  pulsingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10b981',
    marginRight: spacing.sm,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  activeSessionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#10b981',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  sessionDetails: {
    gap: spacing.sm,
  },
  sessionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10b98180',
    letterSpacing: 1,
  },
  sessionValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  sessionCornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 20,
    height: 20,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: '#10b981',
    borderTopLeftRadius: 4,
  },
  sessionCornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: '#10b981',
    borderBottomRightRadius: 4,
  },

  // ========== PARKING SPOTS GRID ==========
  spotsGrid: {
    gap: spacing.lg,
  },
  spotCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98130',
  },
  spotCardGradient: {
    padding: spacing.lg,
    position: 'relative',
  },
  cardGridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.08,
  },
  cardGridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#10b981',
  },

  // Spot Card Header
  spotHeader: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.md,
    zIndex: 10,
  },
  spotNumberSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  spotNumberBox: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98150',
  },
  spotNumberGradient: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  spotNumberLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: '#10b98180',
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  spotNumber: {
    fontSize: 22,
    fontWeight: '900',
    color: '#10b981',
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  typeIconBadge: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98130',
  },
  typeIconGradient: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Status Indicator
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: spacing.xs,
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },

  // Divider
  dividerContainer: {
    marginVertical: spacing.md,
  },
  dividerLine: {
    height: 1,
    backgroundColor: '#10b98120',
  },

  // Spot Information
  spotInfo: {
    marginBottom: spacing.md,
  },
  infoDataRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#10b98170',
    letterSpacing: 1.2,
    marginBottom: spacing.xs / 2,
  },
  infoValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  // Access Footer
  accessFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#10b98120',
    gap: spacing.sm,
  },
  accessText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#10b981',
    letterSpacing: 1.5,
  },

  // Card Corner Decorations
  cardCornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 16,
    height: 16,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: '#10b981',
    borderTopLeftRadius: 4,
  },
  cardCornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 16,
    height: 16,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: '#10b981',
    borderTopRightRadius: 4,
  },
  cardCornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 16,
    height: 16,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderColor: '#10b981',
    borderBottomLeftRadius: 4,
  },
  cardCornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 16,
    height: 16,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: '#10b981',
    borderBottomRightRadius: 4,
  },

  // ========== EMPTY STATE ==========
  emptyState: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98130',
  },
  emptyStateGradient: {
    padding: spacing['3xl'],
    alignItems: 'center',
  },
  emptyIconContainer: {
    borderRadius: 50,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#10b98130',
    marginBottom: spacing.xl,
  },
  emptyIconGradient: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#10b981',
    letterSpacing: 1.5,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#FFFFFF80',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
  emptyDecoration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  emptyLine: {
    width: 60,
    height: 2,
    backgroundColor: '#10b98130',
  },
});
