import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { USE_NATIVE_DRIVER } from '@/utils/animation';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import { colors, typography, spacing } from '@/theme';
import { useTranslation } from '@/hooks';
import { useParkingSpot, useParking } from '@/hooks/useParking';
import { useVehicles } from '@/hooks/useVehicles';
import { ParkingSpotType, ParkingSpotStatus } from '@/types/parking.types';

const { width } = Dimensions.get('window');

type ParkingStackParamList = {
  ParkingSpotDetails: {
    id: string;
    spotData?: {
      id: string;
      spotNumber: string;
      type: ParkingSpotType;
      status: ParkingSpotStatus;
      floor?: string;
      section?: string;
      assignedToUnit?: string;
      allocationType?: 'PRIMARY' | 'SECONDARY' | 'SHARED';
    };
  };
};

type ParkingSpotDetailsRouteProp = RouteProp<ParkingStackParamList, 'ParkingSpotDetails'>;

export const ParkingSpotDetailsScreen = () => {
  const route = useRoute<ParkingSpotDetailsRouteProp>();
  const navigation = useNavigation();
  const { id, spotData } = route.params;

  // Always call hooks unconditionally (React rules)
  const { spot: fetchedSpot, isLoading: isFetchingSpot, dataUpdatedAt } = useParkingSpot(id);

  // IMPORTANT: Use fetchedSpot if available (for real-time updates),
  // otherwise use spotData as fallback for initial display
  const spot = fetchedSpot || spotData;
  const isLoading = isFetchingSpot;

  // Log when spot details update
  useEffect(() => {
    if (spot) {
      console.log('✨ ParkingSpotDetailsScreen: Spot data updated');
      console.log(`   Spot: ${spot.spotNumber}`);
      console.log(`   Status: ${spot.status}`);
      console.log(`   isOccupied: ${spot.isOccupied}`);
      console.log(`   dataUpdatedAt: ${dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : 'N/A'}`);
    }
  }, [spot, dataUpdatedAt]);

  // Parking hooks for session management
  const { activeSession, startSession, endSession } = useParking();
  const [isStarting, setIsStarting] = useState(false);
  const [isEnding, setIsEnding] = useState(false);

  // Get user's vehicles
  const { primaryVehicle, isLoading: isLoadingVehicles } = useVehicles();

  const { t } = useTranslation();

  // Futuristic animations
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // QR code pulsation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    ).start();

    // Glow effect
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

    // Slow rotation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    ).start();

    // Scan line
    Animated.loop(
      Animated.timing(scanLineAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    ).start();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const scanLineTranslate = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-260, 260],
  });

  // Check if there's an active session for this spot
  const hasActiveSessionHere = activeSession?.parkingSpot?.id === spot?.id;

  // Determine spot characteristics
  const isPrimarySpot = spotData?.allocationType === 'PRIMARY';
  const isSecondarySpot = spotData?.allocationType === 'SECONDARY';
  const isSharedSpot = spotData?.allocationType === 'SHARED';
  const isVisitorSpot = spot?.type === ParkingSpotType.VISITOR;
  const isReservedSpot = spot?.type === ParkingSpotType.RESERVED;

  // Determine if spot supports sessions
  const supportsSession = isSecondarySpot || isSharedSpot;

  // Determine if we should show QR code
  const shouldShowQR =
    (hasActiveSessionHere && (isSecondarySpot || isSharedSpot)) || // SHARED/SECONDARY with active session
    isReservedSpot; // RESERVED always shows QR

  const handleStartSession = async () => {
    if (!spot?.id) return;

    // Check if user has a primary vehicle
    if (!primaryVehicle?.id) {
      showAlert(
        t('parking.vehicleRequired'),
        t('parking.vehicleRequiredMessage'),
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('vehicles.addVehicleTitle'),
            onPress: () => {
              showAlert(t('common.info'), t('parking.addVehicleComingSoon'));
            },
          },
        ]
      );
      return;
    }

    showAlert(
      t('parking.startSession'),
      t('parking.startSessionConfirm', { vehicle: `${primaryVehicle.make} ${primaryVehicle.model} (${primaryVehicle.plateNumber})` }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: async () => {
            try {
              setIsStarting(true);
              await startSession({
                parkingSpotId: spot.id,
                vehicleId: primaryVehicle.id
              });
              showAlert(t('common.success'), t('parking.startSessionSuccess'));
            } catch (error: any) {
              showAlert(t('common.error'), error.message || t('parking.startSessionError'));
            } finally {
              setIsStarting(false);
            }
          },
        },
      ]
    );
  };

  const handleEndSession = async () => {
    if (!activeSession?.id) return;

    showAlert(
      t('parking.endSession'),
      t('parking.endSessionConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          style: 'destructive',
          onPress: async () => {
            try {
              setIsEnding(true);
              await endSession(activeSession.id);
              showAlert(t('common.success'), t('parking.endSessionSuccess'));
            } catch (error: any) {
              showAlert(t('common.error'), error.message || t('parking.endSessionError'));
            } finally {
              setIsEnding(false);
            }
          },
        },
      ]
    );
  };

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
        return '#10b981';
      case ParkingSpotStatus.OCCUPIED:
        return '#ef4444';
      case ParkingSpotStatus.RESERVED:
        return '#f59e0b';
      case ParkingSpotStatus.MAINTENANCE:
        return '#6b7280';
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

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#10b981" />
          <Text style={styles.loadingText}>Loading parking spot...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!spot) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>Place non trouvée</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Cosmic Background */}
        <View style={styles.cosmicBackground}>
          <Animated.View
            style={[
              styles.rotatingCircle,
              {
                transform: [{ rotate: spin }],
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
              <View key={`hg-${i}`} style={[styles.headerGridLine, { top: i * 30 }]} />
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
              <Text style={styles.missionCode}>SPOT ID: {spot.id.slice(0, 8).toUpperCase()}</Text>
              <Text style={styles.headerTitle}>◢ PLACE {spot.spotNumber} ◣</Text>
            </View>
          </View>
        </LinearGradient>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Futuristic QR Code Section - Conditional */}
          {shouldShowQR && (
            <View style={styles.qrSection}>
            <LinearGradient
              colors={['#0A0E27', '#1A1B3D', '#0A0E27']}
              style={styles.qrGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {/* Grid overlay for QR section */}
              <View style={styles.qrGridOverlay}>
                {[...Array(6)].map((_, i) => (
                  <View
                    key={`qgrid-${i}`}
                    style={[styles.qrGridLine, { top: i * 60 }]}
                  />
                ))}
              </View>

              {/* Orbital rings */}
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

              {/* Title */}
              <View style={styles.qrHeader}>
                <LinearGradient
                  colors={['#10b981', '#059669']}
                  style={styles.qrTitleGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.qrTitle}>◢ ACCESS QUANTUM CODE ◣</Text>
                </LinearGradient>
                <View style={styles.scanIndicator}>
                  <Animated.View
                    style={[
                      styles.scanDot,
                      {
                        opacity: glowAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.5, 1],
                        }),
                      },
                    ]}
                  />
                  <Text style={styles.scanText}>● SCANNING ENABLED</Text>
                </View>
              </View>

              {/* QR Code Container */}
              <View style={styles.qrContainer}>
                {/* Corner brackets */}
                <View style={styles.cornerTL} />
                <View style={styles.cornerTR} />
                <View style={styles.cornerBL} />
                <View style={styles.cornerBR} />

                {/* Glow effect */}
                <Animated.View
                  style={[
                    styles.neonGlow,
                    {
                      opacity: glowAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.3, 0.8],
                      }),
                    },
                  ]}
                />

                {/* QR Code */}
                <Animated.View
                  style={[
                    styles.qrCodeWrapper,
                    {
                      transform: [{ scale: pulseAnim }],
                    },
                  ]}
                >
                  <LinearGradient
                    colors={['#FFFFFF', '#E0F7FF', '#FFFFFF']}
                    style={styles.qrCodeBg}
                  >
                    <QRCode
                      value={spot.id}
                      size={220}
                      backgroundColor="#FFFFFF"
                      color="#000000"
                    />
                  </LinearGradient>
                </Animated.View>

                {/* Scan line animation */}
                <Animated.View
                  style={[
                    styles.scanLine,
                    {
                      transform: [{ translateY: scanLineTranslate }],
                    },
                  ]}
                />

                {/* Hex data overlay */}
                <View style={styles.hexDataOverlay}>
                  <Text style={styles.hexText}>0x{spot.id.slice(0, 6)}...</Text>
                </View>
              </View>

              {/* Instructions */}
              <View style={styles.instructionsPanel}>
                <View style={styles.instructionLine}>
                  <Text style={styles.instructionIcon}>▸</Text>
                  <Text style={styles.instructionText}>POSITION QR CODE AT SCANNER</Text>
                </View>
                <View style={styles.instructionLine}>
                  <Text style={styles.instructionIcon}>▸</Text>
                  <Text style={styles.instructionText}>MAINTAIN 15-30CM DISTANCE</Text>
                </View>
                <View style={styles.instructionLine}>
                  <Text style={styles.instructionIcon}>▸</Text>
                  <Text style={styles.instructionText}>WAIT FOR CONFIRMATION SIGNAL</Text>
                </View>
              </View>
            </LinearGradient>
          </View>
          )}

          {/* Vehicle Info for PRIMARY spots */}
          {isPrimarySpot && (
            <View style={styles.vehicleInfoCard}>
              <LinearGradient
                colors={['#3b82f615', '#3b82f625', '#3b82f615']}
                style={styles.vehicleInfoGradient}
              >
                <View style={styles.vehicleInfoHeader}>
                  <View style={styles.vehicleHeaderLine} />
                  <Text style={styles.vehicleInfoTitle}>◆ ACCÈS AUTOMATIQUE ◆</Text>
                  <View style={styles.vehicleHeaderLine} />
                </View>

                <View style={styles.vehicleInfoContent}>
                  <View style={styles.vehicleIconContainer}>
                    <Ionicons name="car-sport" size={48} color="#3b82f6" />
                  </View>

                  <Text style={styles.vehicleInfoText}>
                    Votre place est <Text style={styles.vehicleHighlight}>permanente</Text>.
                  </Text>

                  <View style={styles.accessMethodsContainer}>
                    <View style={styles.accessMethod}>
                      <Ionicons name="card" size={24} color="#3b82f6" />
                      <Text style={styles.accessMethodText}>Badge RFID</Text>
                    </View>
                    <View style={styles.accessMethod}>
                      <Ionicons name="car" size={24} color="#3b82f6" />
                      <Text style={styles.accessMethodText}>Plaque enregistrée</Text>
                    </View>
                    <View style={styles.accessMethod}>
                      <Ionicons name="finger-print" size={24} color="#3b82f6" />
                      <Text style={styles.accessMethodText}>Gardien</Text>
                    </View>
                  </View>

                  <View style={styles.plateContainer}>
                    <Text style={styles.plateLabel}>PLAQUE ENREGISTRÉE</Text>
                    <View style={styles.plateBox}>
                      <LinearGradient
                        colors={['#3b82f6', '#2563eb']}
                        style={styles.plateGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={styles.plateText}>XX-123-YY</Text>
                        <Text style={styles.plateCountry}>🇫🇷 FRANCE</Text>
                      </LinearGradient>
                    </View>
                  </View>

                  <Text style={styles.vehicleNote}>
                    💡 Présentez-vous à la barrière, l'accès est automatique via reconnaissance de plaque.
                  </Text>
                </View>
              </LinearGradient>
            </View>
          )}

          {/* QR Instructions for SHARED/SECONDARY with active session */}
          {shouldShowQR && hasActiveSessionHere && !isReservedSpot && (
            <View style={styles.qrInstructionsCard}>
              <LinearGradient
                colors={['#10b98115', '#10b98125', '#10b98115']}
                style={styles.qrInstructionsGradient}
              >
                <View style={styles.qrInstructionsHeader}>
                  <Ionicons name="qr-code" size={24} color="#10b981" />
                  <Text style={styles.qrInstructionsTitle}>Utilisation du QR Code</Text>
                </View>
                <Text style={styles.qrInstructionsText}>
                  Montrez ce QR code au gardien si demandé pour prouver que vous avez une session active sur cette place.
                </Text>
                <View style={styles.qrInstructionsBullets}>
                  <View style={styles.instructionBullet}>
                    <Text style={styles.bulletIcon}>✓</Text>
                    <Text style={styles.bulletText}>Accès via reconnaissance de plaque prioritaire</Text>
                  </View>
                  <View style={styles.instructionBullet}>
                    <Text style={styles.bulletIcon}>✓</Text>
                    <Text style={styles.bulletText}>QR code en backup si problème technique</Text>
                  </View>
                </View>
              </LinearGradient>
            </View>
          )}

          {/* Status Card */}
          <View style={styles.statusCard}>
            <LinearGradient
              colors={[
                `${getStatusColor(spot.status)}15`,
                `${getStatusColor(spot.status)}25`,
                `${getStatusColor(spot.status)}15`,
              ]}
              style={styles.statusGradient}
            >
              <View style={styles.statusHeader}>
                <View style={styles.statusHeaderLine} />
                <Text style={styles.statusHeaderText}>◆ STATUS ◆</Text>
                <View style={styles.statusHeaderLine} />
              </View>

              <View style={styles.statusContent}>
                <Ionicons
                  name={
                    spot.status === ParkingSpotStatus.AVAILABLE
                      ? 'checkmark-circle'
                      : spot.status === ParkingSpotStatus.OCCUPIED
                      ? 'alert-circle'
                      : 'information-circle'
                  }
                  size={32}
                  color={getStatusColor(spot.status)}
                />
                <Text style={[styles.statusLabel, { color: getStatusColor(spot.status) }]}>
                  {getStatusLabel(spot.status).toUpperCase()}
                </Text>
              </View>
            </LinearGradient>
          </View>

          {/* Information Panel */}
          <View style={styles.infoPanel}>
            <LinearGradient
              colors={['#0A0E2715', '#1A1B3D25', '#0A0E2715']}
              style={styles.infoPanelGradient}
            >
              <View style={styles.panelHeader}>
                <View style={styles.panelHeaderLine} />
                <Text style={styles.panelTitle}>◆ INFORMATIONS ◆</Text>
                <View style={styles.panelHeaderLine} />
              </View>

              <View style={styles.dataMatrix}>
                {/* Type */}
                <View style={styles.dataRow}>
                  <View style={styles.dataLabel}>
                    <View style={styles.dataIconBox}>
                      <LinearGradient
                        colors={['#10b98115', '#10b98125']}
                        style={styles.dataIconGradient}
                      >
                        <Ionicons name={getTypeIcon(spot.type)} size={20} color="#10b981" />
                      </LinearGradient>
                    </View>
                    <Text style={styles.dataKey}>TYPE</Text>
                  </View>
                  <Text style={styles.dataValue}>{getTypeLabel(spot.type)}</Text>
                </View>

                {/* Floor */}
                {spot.floor && (
                  <View style={styles.dataRow}>
                    <View style={styles.dataLabel}>
                      <View style={styles.dataIconBox}>
                        <LinearGradient
                          colors={['#10b98115', '#10b98125']}
                          style={styles.dataIconGradient}
                        >
                          <Ionicons name="layers" size={20} color="#10b981" />
                        </LinearGradient>
                      </View>
                      <Text style={styles.dataKey}>ÉTAGE</Text>
                    </View>
                    <Text style={styles.dataValue}>{spot.floor}</Text>
                  </View>
                )}

                {/* Section */}
                {spot.section && (
                  <View style={styles.dataRow}>
                    <View style={styles.dataLabel}>
                      <View style={styles.dataIconBox}>
                        <LinearGradient
                          colors={['#10b98115', '#10b98125']}
                          style={styles.dataIconGradient}
                        >
                          <Ionicons name="location" size={20} color="#10b981" />
                        </LinearGradient>
                      </View>
                      <Text style={styles.dataKey}>SECTION</Text>
                    </View>
                    <Text style={styles.dataValue}>{spot.section}</Text>
                  </View>
                )}

                {/* Assigned Unit */}
                {spot.assignedToUnit && (
                  <View style={styles.dataRow}>
                    <View style={styles.dataLabel}>
                      <View style={styles.dataIconBox}>
                        <LinearGradient
                          colors={['#10b98115', '#10b98125']}
                          style={styles.dataIconGradient}
                        >
                          <Ionicons name="home" size={20} color="#10b981" />
                        </LinearGradient>
                      </View>
                      <Text style={styles.dataKey}>UNITÉ ASSIGNÉE</Text>
                    </View>
                    <Text style={styles.dataValue}>{spot.assignedToUnit}</Text>
                  </View>
                )}
              </View>
            </LinearGradient>
          </View>

          {/* Session Controls - Conditional based on spot type */}
          {isPrimarySpot && (
            <View style={styles.infoCard}>
              <LinearGradient
                colors={['#3b82f615', '#3b82f625', '#3b82f615']}
                style={styles.infoCardGradient}
              >
                <View style={styles.infoCardHeader}>
                  <Ionicons name="information-circle" size={24} color="#3b82f6" />
                  <Text style={styles.infoCardTitle}>Place Dédiée</Text>
                </View>
                <Text style={styles.infoCardText}>
                  Ceci est votre place de parking personnelle. Vous n'avez pas besoin de démarrer
                  ou terminer une session - elle vous est assignée en permanence.
                </Text>
              </LinearGradient>
            </View>
          )}

          {isVisitorSpot && (
            <View style={styles.infoCard}>
              <LinearGradient
                colors={['#f59e0b15', '#f59e0b25', '#f59e0b15']}
                style={styles.infoCardGradient}
              >
                <View style={styles.infoCardHeader}>
                  <Ionicons name="people" size={24} color="#f59e0b" />
                  <Text style={styles.infoCardTitle}>Place Visiteur</Text>
                </View>
                <Text style={styles.infoCardText}>
                  Les places visiteurs sont gérées par réservation. Contactez l'administration
                  pour réserver une place pour vos invités.
                </Text>
              </LinearGradient>
            </View>
          )}

          {/* SECONDARY Spot - Sessions optionnelles */}
          {isSecondarySpot && (
            <View style={styles.sessionControlCard}>
              <LinearGradient
                colors={['#10b98115', '#10b98125', '#10b98115']}
                style={styles.sessionControlGradient}
              >
                <View style={styles.sessionControlHeader}>
                  <View style={[styles.sessionHeaderLine, { backgroundColor: '#10b98150' }]} />
                  <Text style={[styles.sessionControlTitle, { color: '#10b981' }]}>
                    🔵 PLACE SECONDAIRE PERSONNELLE
                  </Text>
                  <View style={[styles.sessionHeaderLine, { backgroundColor: '#10b98150' }]} />
                </View>

                <Text style={styles.secondaryDescription}>
                  Votre place de backup personnelle. Sessions recommandées pour le tracking,
                  mais accès autorisé même sans session.
                </Text>

                {hasActiveSessionHere ? (
                  <>
                    <View style={[styles.activeSessionBanner, { borderColor: '#10b98150' }]}>
                      <Ionicons name="checkmark-circle" size={32} color="#10b981" />
                      <Text style={styles.activeSessionText}>SESSION EN COURS</Text>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.sessionButton,
                        styles.endButton,
                        isEnding && styles.disabledButton,
                      ]}
                      onPress={handleEndSession}
                      disabled={isEnding}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={['#ef4444', '#dc2626', '#b91c1c']}
                        style={styles.sessionButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        {isEnding ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <>
                            <Ionicons name="stop-circle" size={24} color="#FFFFFF" />
                            <Text style={styles.sessionButtonText}>TERMINER LA SESSION</Text>
                          </>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>
                  </>
                ) : activeSession ? (
                  <View style={styles.infoCard}>
                    <LinearGradient
                      colors={['#f59e0b15', '#f59e0b25', '#f59e0b15']}
                      style={styles.infoCardGradient}
                    >
                      <View style={styles.infoCardHeader}>
                        <Ionicons name="alert-circle" size={24} color="#f59e0b" />
                        <Text style={styles.infoCardTitle}>Session active ailleurs</Text>
                      </View>
                      <Text style={styles.infoCardText}>
                        Vous avez déjà une session active sur la place{' '}
                        {activeSession.parkingSpot?.spotNumber}. Terminez-la d'abord.
                      </Text>
                      <TouchableOpacity
                        style={[
                          styles.sessionButton,
                          styles.endButton,
                          isEnding && styles.disabledButton,
                        ]}
                        onPress={handleEndSession}
                        disabled={isEnding}
                        activeOpacity={0.8}
                      >
                        <LinearGradient
                          colors={['#ef4444', '#dc2626', '#b91c1c']}
                          style={styles.sessionButtonGradient}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                        >
                          {isEnding ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : (
                            <>
                              <Ionicons name="stop-circle" size={24} color="#FFFFFF" />
                              <Text style={styles.sessionButtonText}>TERMINER LA SESSION</Text>
                            </>
                          )}
                        </LinearGradient>
                      </TouchableOpacity>
                    </LinearGradient>
                  </View>
                ) : (
                  <>
                    <View style={styles.optionalBadge}>
                      <Ionicons name="information-circle" size={16} color="#10b981" />
                      <Text style={styles.optionalText}>Session optionnelle - Accès libre</Text>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.sessionButton,
                        styles.startButton,
                        (isStarting || spot.status === ParkingSpotStatus.OCCUPIED) && styles.disabledButton,
                      ]}
                      onPress={handleStartSession}
                      disabled={isStarting || spot.status === ParkingSpotStatus.OCCUPIED}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={['#10b981', '#059669', '#047857']}
                        style={styles.sessionButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        {isStarting ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <>
                            <Ionicons name="play-circle" size={24} color="#FFFFFF" />
                            <Text style={styles.sessionButtonText}>DÉMARRER SESSION (Optionnel)</Text>
                          </>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>
                  </>
                )}
              </LinearGradient>
            </View>
          )}

          {/* SHARED Spot - Sessions obligatoires */}
          {isSharedSpot && (
            <View style={styles.sessionControlCard}>
              <LinearGradient
                colors={['#f59e0b15', '#f59e0b25', '#f59e0b15']}
                style={styles.sessionControlGradient}
              >
                <View style={styles.sessionControlHeader}>
                  <View style={[styles.sessionHeaderLine, { backgroundColor: '#f59e0b50' }]} />
                  <Text style={[styles.sessionControlTitle, { color: '#f59e0b' }]}>
                    🟡 PLACE PARTAGÉE - POOL
                  </Text>
                  <View style={[styles.sessionHeaderLine, { backgroundColor: '#f59e0b50' }]} />
                </View>

                <Text style={styles.sharedDescription}>
                  Place partagée entre plusieurs résidents. Session OBLIGATOIRE pour éviter
                  les conflits.
                </Text>

                {/* Shared users info */}
                <View style={styles.sharedUsersCard}>
                  <View style={styles.sharedUsersHeader}>
                    <Ionicons name="people" size={20} color="#f59e0b" />
                    <Text style={styles.sharedUsersTitle}>Autres utilisateurs autorisés:</Text>
                  </View>
                  <View style={styles.sharedUsersList}>
                    <Text style={styles.sharedUserItem}>• Pierre D. (Appt 201)</Text>
                    <Text style={styles.sharedUserItem}>• Marie L. (Appt 203)</Text>
                    <Text style={styles.sharedUserItem}>• Lucas B. (Appt 205)</Text>
                  </View>
                </View>

                {hasActiveSessionHere ? (
                  <>
                    <View style={[styles.activeSessionBanner, { borderColor: '#f59e0b50', backgroundColor: '#f59e0b15' }]}>
                      <Ionicons name="checkmark-circle" size={32} color="#f59e0b" />
                      <Text style={[styles.activeSessionText, { color: '#f59e0b' }]}>SESSION EN COURS</Text>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.sessionButton,
                        styles.endButton,
                        isEnding && styles.disabledButton,
                      ]}
                      onPress={handleEndSession}
                      disabled={isEnding}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={['#ef4444', '#dc2626', '#b91c1c']}
                        style={styles.sessionButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        {isEnding ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <>
                            <Ionicons name="stop-circle" size={24} color="#FFFFFF" />
                            <Text style={styles.sessionButtonText}>TERMINER LA SESSION</Text>
                          </>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>
                  </>
                ) : activeSession ? (
                  <View style={styles.infoCard}>
                    <LinearGradient
                      colors={['#ef444415', '#ef444425', '#ef444415']}
                      style={styles.infoCardGradient}
                    >
                      <View style={styles.infoCardHeader}>
                        <Ionicons name="alert-circle" size={24} color="#ef4444" />
                        <Text style={[styles.infoCardTitle, { color: '#ef4444' }]}>Session active ailleurs</Text>
                      </View>
                      <Text style={styles.infoCardText}>
                        Vous avez déjà une session active sur la place{' '}
                        {activeSession.parkingSpot?.spotNumber}. Terminez-la d'abord.
                      </Text>
                      <TouchableOpacity
                        style={[
                          styles.sessionButton,
                          styles.endButton,
                          isEnding && styles.disabledButton,
                        ]}
                        onPress={handleEndSession}
                        disabled={isEnding}
                        activeOpacity={0.8}
                      >
                        <LinearGradient
                          colors={['#ef4444', '#dc2626', '#b91c1c']}
                          style={styles.sessionButtonGradient}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                        >
                          {isEnding ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : (
                            <>
                              <Ionicons name="stop-circle" size={24} color="#FFFFFF" />
                              <Text style={styles.sessionButtonText}>TERMINER LA SESSION</Text>
                            </>
                          )}
                        </LinearGradient>
                      </TouchableOpacity>
                    </LinearGradient>
                  </View>
                ) : (
                  <>
                    <View style={styles.mandatoryBadge}>
                      <Ionicons name="alert-circle" size={16} color="#ef4444" />
                      <Text style={styles.mandatoryText}>⚠️ SESSION OBLIGATOIRE AVANT UTILISATION</Text>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.sessionButton,
                        styles.startButtonShared,
                        (isStarting || spot.status === ParkingSpotStatus.OCCUPIED) && styles.disabledButton,
                      ]}
                      onPress={handleStartSession}
                      disabled={isStarting || spot.status === ParkingSpotStatus.OCCUPIED}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={['#f59e0b', '#d97706', '#b45309']}
                        style={styles.sessionButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        {isStarting ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <>
                            <Ionicons name="play-circle" size={24} color="#FFFFFF" />
                            <Text style={styles.sessionButtonText}>DÉMARRER SESSION (OBLIGATOIRE)</Text>
                          </>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>
                  </>
                )}
              </LinearGradient>
            </View>
          )}

          {/* Footer note - Conditional based on spot type */}
          {!isPrimarySpot && (
            <View style={styles.footerNote}>
              <View style={styles.footerIconContainer}>
                <Ionicons
                  name="information-circle"
                  size={20}
                  color={isSharedSpot ? "#f59e0b" : "#10b981"}
                />
              </View>
              <Text style={styles.footerText}>
                {shouldShowQR && isSecondarySpot
                  ? "Présentez ce QR code au gardien si demandé. L'accès par reconnaissance de plaque reste prioritaire."
                  : shouldShowQR && isSharedSpot
                  ? "⚠️ QR code obligatoire pour prouver votre session active. Montrez-le au gardien à l'entrée."
                  : isSecondarySpot
                  ? "Place personnelle - Session optionnelle. Démarrez une session pour le tracking ou accédez librement."
                  : isSharedSpot
                  ? "⚠️ Place partagée - Démarrez OBLIGATOIREMENT une session avant d'utiliser cette place."
                  : isVisitorSpot
                  ? "Les places visiteurs sont réservées via le système d'invitations. Contactez l'administration."
                  : "Démarrez une session sur cette place pour générer un QR code d'accès."}
              </Text>
            </View>
          )}

          <View style={styles.bottomSpacer} />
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
  rotatingCircle: {
    position: 'absolute',
    top: -200,
    right: -200,
    width: 600,
    height: 600,
    borderRadius: 300,
    borderWidth: 1,
    borderColor: '#10b98115',
    borderStyle: 'dashed',
  },

  // ========== HEADER ==========
  spatialHeader: {
    paddingTop: 60,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    position: 'relative',
  },
  headerGrid: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    height: 90,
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
    marginBottom: spacing.xs / 2,
    textTransform: 'uppercase',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
  },

  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },

  // ========== LOADING ==========
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#050815',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 12,
    fontWeight: '600',
    color: '#10b981',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  errorText: {
    fontSize: typography.fontSize.base,
    color: '#ffffff',
  },

  // ========== QR CODE SECTION ==========
  qrSection: {
    marginBottom: spacing.md,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98130',
  },
  qrGradient: {
    padding: spacing.md,
    paddingVertical: spacing.lg,
    position: 'relative',
  },
  qrGridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.08,
  },
  qrGridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#10b981',
  },

  // Orbital rings
  orbitalRing1: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 320,
    height: 320,
    marginLeft: -160,
    marginTop: -160,
    borderRadius: 160,
    borderWidth: 1,
    borderColor: '#10b98120',
    borderStyle: 'dashed',
  },
  orbitalRing2: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 380,
    height: 380,
    marginLeft: -190,
    marginTop: -190,
    borderRadius: 190,
    borderWidth: 1,
    borderColor: '#10b98110',
  },

  // QR Header
  qrHeader: {
    alignItems: 'center',
    marginBottom: spacing.md,
    zIndex: 10,
  },
  qrTitleGradient: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  qrTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0A0E27',
    letterSpacing: 2,
    textAlign: 'center',
  },
  scanIndicator: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  scanDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
  },
  scanText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10b981',
    letterSpacing: 1.5,
  },

  // QR Container
  qrContainer: {
    alignSelf: 'center',
    width: 280,
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: spacing.xl,
    position: 'relative',
  },

  // Corner brackets
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 40,
    height: 40,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#10b981',
    borderTopLeftRadius: 4,
  },
  cornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 40,
    height: 40,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: '#10b981',
    borderTopRightRadius: 4,
  },
  cornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#10b981',
    borderBottomLeftRadius: 4,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: '#10b981',
    borderBottomRightRadius: 4,
  },

  // Neon glow
  neonGlow: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#10b981',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 30,
  },

  // QR Code
  qrCodeWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  qrCodeBg: {
    padding: spacing.md,
    borderRadius: 16,
  },

  // Scan line
  scanLine: {
    position: 'absolute',
    width: '100%',
    height: 2,
    backgroundColor: '#10b981',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },

  // Hex data
  hexDataOverlay: {
    position: 'absolute',
    bottom: -30,
    right: 0,
  },
  hexText: {
    fontSize: 10,
    fontFamily: 'monospace',
    color: '#10b981',
    opacity: 0.6,
    letterSpacing: 2,
  },

  // Instructions
  instructionsPanel: {
    backgroundColor: '#FFFFFF08',
    borderRadius: 12,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#10b98130',
  },
  instructionLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  instructionIcon: {
    fontSize: 14,
    color: '#10b981',
    marginRight: spacing.md,
    fontWeight: 'bold',
  },
  instructionText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 1,
    opacity: 0.9,
  },

  // ========== STATUS CARD ==========
  statusCard: {
    marginBottom: spacing.md,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98130',
  },
  statusGradient: {
    padding: spacing.md,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  statusHeaderLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#10b98150',
  },
  statusHeaderText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10b981',
    letterSpacing: 1,
  },
  statusContent: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  // ========== INFORMATION PANEL ==========
  infoPanel: {
    marginBottom: spacing.md,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98130',
  },
  infoPanelGradient: {
    padding: spacing.md,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  panelHeaderLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#10b98150',
  },
  panelTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10b981',
    letterSpacing: 1,
  },

  // Data Matrix
  dataMatrix: {
    gap: spacing.sm,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#10b98115',
  },
  dataLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dataIconBox: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98130',
  },
  dataIconGradient: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dataKey: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10b98180',
    letterSpacing: 1,
  },
  dataValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  // ========== FOOTER NOTE ==========
  footerNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: '#10b98115',
    padding: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#10b98130',
  },
  footerIconContainer: {
    marginTop: 2,
  },
  footerText: {
    flex: 1,
    fontSize: 12,
    color: '#FFFFFF90',
    lineHeight: 18,
    letterSpacing: 0.3,
  },

  bottomSpacer: {
    height: spacing.xl,
  },

  // ========== INFO CARD ==========
  infoCard: {
    marginBottom: spacing.md,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98130',
  },
  infoCardGradient: {
    padding: spacing.md,
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  infoCardText: {
    fontSize: 13,
    color: '#FFFFFF90',
    lineHeight: 20,
    letterSpacing: 0.3,
  },

  // ========== SESSION CONTROLS ==========
  sessionControlCard: {
    marginBottom: spacing.md,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98150',
  },
  sessionControlGradient: {
    padding: spacing.md,
  },
  sessionControlHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  sessionHeaderLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#10b98150',
  },
  sessionControlTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10b981',
    letterSpacing: 1,
  },
  sessionInfoText: {
    fontSize: 13,
    color: '#FFFFFF90',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  activeSessionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: '#10b98115',
    padding: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#10b98150',
    marginBottom: spacing.lg,
  },
  activeSessionText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#10b981',
    letterSpacing: 1,
  },
  sessionButton: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  startButton: {
    borderColor: '#10b98150',
  },
  startButtonShared: {
    borderColor: '#f59e0b50',
  },
  endButton: {
    borderColor: '#ef444450',
  },
  disabledButton: {
    opacity: 0.5,
  },
  sessionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  sessionButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },

  // ========== VEHICLE INFO CARD (PRIMARY) ==========
  vehicleInfoCard: {
    marginBottom: spacing.md,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#3b82f650',
  },
  vehicleInfoGradient: {
    padding: spacing.md,
  },
  vehicleInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  vehicleHeaderLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#3b82f650',
  },
  vehicleInfoTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3b82f6',
    letterSpacing: 1,
  },
  vehicleInfoContent: {
    alignItems: 'center',
  },
  vehicleIconContainer: {
    marginBottom: spacing.lg,
    backgroundColor: '#3b82f615',
    padding: spacing.lg,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: '#3b82f630',
  },
  vehicleInfoText: {
    fontSize: 14,
    color: '#FFFFFF90',
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  vehicleHighlight: {
    color: '#3b82f6',
    fontWeight: '800',
  },
  accessMethodsContainer: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  accessMethod: {
    alignItems: 'center',
    backgroundColor: '#3b82f610',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3b82f630',
    minWidth: 100,
  },
  accessMethodText: {
    fontSize: 11,
    color: '#FFFFFF90',
    marginTop: spacing.xs,
    fontWeight: '600',
  },
  plateContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    width: '100%',
  },
  plateLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#3b82f680',
    letterSpacing: 1.5,
    marginBottom: spacing.sm,
  },
  plateBox: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#3b82f650',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  plateGradient: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  plateText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 4,
    fontFamily: 'monospace',
  },
  plateCountry: {
    fontSize: 10,
    color: '#FFFFFF90',
    marginTop: spacing.xs,
    fontWeight: '600',
  },
  vehicleNote: {
    fontSize: 12,
    color: '#FFFFFF70',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: spacing.md,
  },

  // ========== QR INSTRUCTIONS CARD ==========
  qrInstructionsCard: {
    marginBottom: spacing.md,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98150',
  },
  qrInstructionsGradient: {
    padding: spacing.md,
  },
  qrInstructionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  qrInstructionsTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#10b981',
    letterSpacing: 0.5,
  },
  qrInstructionsText: {
    fontSize: 13,
    color: '#FFFFFF90',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  qrInstructionsBullets: {
    gap: spacing.md,
  },
  instructionBullet: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  bulletIcon: {
    fontSize: 16,
    color: '#10b981',
    fontWeight: 'bold',
  },
  bulletText: {
    flex: 1,
    fontSize: 12,
    color: '#FFFFFF80',
    lineHeight: 18,
  },

  // ========== SECONDARY/SHARED SPECIFIC STYLES ==========
  secondaryDescription: {
    fontSize: 13,
    color: '#FFFFFF90',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  sharedDescription: {
    fontSize: 13,
    color: '#FFFFFF90',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  optionalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: '#10b98115',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10b98130',
    marginBottom: spacing.lg,
  },
  optionalText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10b981',
    letterSpacing: 0.5,
  },
  mandatoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: '#ef444415',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ef444430',
    marginBottom: spacing.lg,
  },
  mandatoryText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ef4444',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  sharedUsersCard: {
    backgroundColor: '#f59e0b10',
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#f59e0b30',
    marginBottom: spacing.lg,
  },
  sharedUsersHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  sharedUsersTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#f59e0b',
    letterSpacing: 0.5,
  },
  sharedUsersList: {
    gap: spacing.xs,
    paddingLeft: spacing.md,
  },
  sharedUserItem: {
    fontSize: 12,
    color: '#FFFFFF80',
    lineHeight: 18,
  },
});
