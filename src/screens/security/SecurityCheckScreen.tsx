import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Platform,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Input, Button, Card } from '@/components/common';
import { colors, typography, spacing } from '@/theme';
import { useSecurityCheck } from '@/hooks/useSecurityCheck';
import { showAlert } from '@/utils/alert';
import { USE_NATIVE_DRIVER } from '@/utils/animation';
import type { VisitorInfo } from '@/repositories/SecurityCheckRepository';
import { WebQRScanner } from '@/components/web/WebQRScanner';
import { useTranslation } from '@/hooks';

// Conditional camera import for native only
let CameraView: any = null;
let Camera: any = null;
if (Platform.OS !== 'web') {
  const cameraModule = require('expo-camera');
  CameraView = cameraModule.CameraView;
  Camera = cameraModule.Camera;
}

type InputMode = 'scan' | 'manual';

export default function SecurityCheckScreen() {
  // États
  const [inputMode, setInputMode] = useState<InputMode>('scan');
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [verifiedVisitor, setVerifiedVisitor] = useState<VisitorInfo | null>(null);
  const [plateNumber, setPlateNumber] = useState('');
  const [plateError, setPlateError] = useState('');

  const {
    verifyCodeAsync,
    isVerifying,
    checkInAsync,
    isCheckingIn,
    resetVerification,
    resetCheckIn,
  } = useSecurityCheck();

  const { t } = useTranslation();

  // Animations pour l'effet spatial/cyberpunk
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  // Démarrer les animations au montage
  useEffect(() => {
    // Animation de pulsation (2s)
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

    // Animation de brillance (1.5s)
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    ).start();

    // Animation de rotation (20s)
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    ).start();

    // Animation de ligne de scan (3s)
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(scanLineAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    ).start();
  }, []);

  // Demander permission caméra
  useEffect(() => {
    (async () => {
      if (Platform.OS === 'web') {
        // On web, permission is requested when getUserMedia is called
        setHasPermission(true);
      } else {
        const { status } = await Camera.requestCameraPermissionsAsync();
        setHasPermission(status === 'granted');
      }
    })();
  }, []);

  // Vérifier un code d'accès
  const verifyAccessCode = async (code: string) => {
    if (!code || code.length < 4) {
      showAlert(t('common.error'), t('securityCheck.invalidCode'));
      return;
    }

    try {
      const visitor = await verifyCodeAsync(code);
      setVerifiedVisitor(visitor);
      setScanned(true);

      // Auto-fill plate si disponible
      if (visitor.plateNumber) {
        setPlateNumber(visitor.plateNumber);
      }
    } catch (error: any) {
      const errorMessage = error?.message || error?.error || t('securityCheck.invalidCode');
      showAlert(t('common.error'), errorMessage);
      setScanned(false);
      setVerifiedVisitor(null);
      resetVerification();
    }
  };

  // Scanner QR code
  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (scanned) return;
    await verifyAccessCode(data);
  };

  // Vérifier code manuel
  const handleManualVerify = async () => {
    await verifyAccessCode(manualCode);
  };

  // Valider l'entrée
  const handleCheckIn = async () => {
    // Validation plaque
    if (!plateNumber.trim()) {
      setPlateError(t('securityCheck.plateRequired'));
      return;
    }

    if (plateNumber.trim().length < 2) {
      setPlateError(t('securityCheck.invalidPlate'));
      return;
    }

    setPlateError('');

    try {
      const result = await checkInAsync({
        accessCode: verifiedVisitor!.accessCode,
        plateNumber: plateNumber.trim().toUpperCase(),
      });

      // Success
      let message = t('securityCheck.checkInSuccess', { name: verifiedVisitor!.name });
      if (result && result.barrierOpened) {
        message += `\n\n✅ ${t('securityCheck.barrierOpened', { barrier: result.barrier?.name || 'principale' })}`;
      }

      showAlert(
        t('securityCheck.entryValidated'),
        message,
        [
          {
            text: t('common.ok'),
            onPress: () => {
              // Reset pour nouveau scan
              setVerifiedVisitor(null);
              setScanned(false);
              setManualCode('');
              setPlateNumber('');
              resetVerification();
              resetCheckIn();
            },
          },
        ]
      );
    } catch (error: any) {
      const errorMessage = error?.message || error?.error || t('securityCheck.checkInError');
      showAlert(t('common.error'), errorMessage);
    }
  };

  // Reset scan
  const handleReset = () => {
    setVerifiedVisitor(null);
    setScanned(false);
    setManualCode('');
    setPlateNumber('');
    setPlateError('');
    resetVerification();
    resetCheckIn();
  };

  // Rendu permission caméra
  if (hasPermission === null) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LinearGradient
          colors={['#050815', '#0A0E27', '#1A1B3D']}
          style={styles.gradientBackground}
        >
          <View style={styles.centerContainer}>
            <Animated.View
              style={[
                styles.loadingIcon,
                {
                  transform: [
                    {
                      rotate: rotateAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0deg', '360deg'],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Ionicons name="shield-checkmark" size={60} color="#00F5FF" />
            </Animated.View>
            <Text style={styles.loadingTextSpatial}>◢ INITIALISATION PROTOCOLE SÉCURITE ◣</Text>
            <ActivityIndicator size="large" color="#00F5FF" style={{ marginTop: 20 }} />
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LinearGradient
          colors={['#050815', '#0A0E27', '#1A1B3D']}
          style={styles.gradientBackground}
        >
          <View style={styles.centerContainer}>
            <View style={styles.errorIconContainer}>
              <Ionicons name="camera-outline" size={60} color="#FF4444" />
            </View>
            <Text style={styles.errorTitleSpatial}>⬢ ACCÈS CAMÉRA REFUSÉ ⬢</Text>
            <Text style={styles.errorTextSpatial}>
              ▸ Le scanner nécessite l'accès à la caméra
            </Text>
            <Text style={styles.errorTextSpatial}>
              ▸ Veuillez activer la caméra dans les paramètres
            </Text>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#050815', '#0A0E27', '#1A1B3D']}
        style={styles.container}
      >
        {/* Cyberpunk Grid Overlay */}
        <View style={styles.gridOverlay}>
          {[...Array(8)].map((_, i) => (
            <View key={`h-${i}`} style={[styles.gridLineH, { top: i * 60 }]} />
          ))}
          {[...Array(5)].map((_, i) => (
            <View key={`v-${i}`} style={[styles.gridLineV, { left: i * 80 }]} />
          ))}
        </View>

        {/* Spatial Header */}
        <View style={styles.spatialHeader}>
          {/* Holographic Title */}
          <LinearGradient
            colors={['#00F5FF', '#00D4FF']}
            style={styles.holographicTitleBar}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.holographicTitle}>◢ SYSTÈME CONTRÔLE D'ACCÈS ◣</Text>
          </LinearGradient>

          {/* Security Icon with Glow */}
          <Animated.View
            style={[
              styles.headerIconWrapper,
              {
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            <View style={styles.orbitalRing1Wrapper}>
              <Animated.View
                style={[
                  styles.orbitalRing1,
                  {
                    transform: [
                      {
                        rotate: rotateAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0deg', '360deg'],
                        }),
                      },
                    ],
                  },
                ]}
              />
            </View>
            <View style={styles.orbitalRing2Wrapper}>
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
            <View style={styles.headerIconSpatial}>
              <Ionicons name="shield-checkmark" size={28} color="#00F5FF" />
            </View>
          </Animated.View>

          {/* Mode Toggle - Spatial */}
          <View style={styles.modeToggleSpatial}>
            <TouchableOpacity
              style={[
                styles.modeButtonSpatial,
                inputMode === 'scan' && styles.modeButtonSpatialActive,
              ]}
              onPress={() => {
                setInputMode('scan');
                handleReset();
              }}
              disabled={isVerifying || isCheckingIn}
            >
              <Ionicons
                name="qr-code-outline"
                size={20}
                color={inputMode === 'scan' ? '#00FF00' : '#00F5FF'}
              />
              <Text
                style={[
                  styles.modeButtonTextSpatial,
                  inputMode === 'scan' && styles.modeButtonTextSpatialActive,
                ]}
              >
                ◆ SCANNER QR
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modeButtonSpatial,
                inputMode === 'manual' && styles.modeButtonSpatialActive,
              ]}
              onPress={() => {
                setInputMode('manual');
                handleReset();
              }}
              disabled={isVerifying || isCheckingIn}
            >
              <Ionicons
                name="keypad-outline"
                size={20}
                color={inputMode === 'manual' ? '#00FF00' : '#00F5FF'}
              />
              <Text
                style={[
                  styles.modeButtonTextSpatial,
                  inputMode === 'manual' && styles.modeButtonTextSpatialActive,
                ]}
              >
                ◆ MANUEL
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Scanner QR Mode */}
          {inputMode === 'scan' && !verifiedVisitor && (
            <View style={styles.scanCardSpatial}>
              {/* Scan Header */}
              <View style={styles.scanHeaderSpatial}>
                <Ionicons name="scan-outline" size={24} color="#00F5FF" />
                <Text style={styles.scanTitleSpatial}>⬢ SCANNER ACTIF ⬢</Text>
              </View>

              {/* Camera Container with Futuristic Frame */}
              <View style={styles.cameraContainerSpatial}>
                {Platform.OS === 'web' ? (
                  <WebQRScanner
                    style={styles.camera}
                    onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                  />
                ) : (
                  <CameraView
                    style={styles.camera}
                    facing="back"
                    barcodeScannerSettings={{
                      barcodeTypes: ['qr'],
                    }}
                    onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                  />
                )}

                {/* Futuristic Scanner Frame */}
                <View style={styles.scannerOverlay}>
                  <View style={styles.scannerFrameSpatial}>
                    {/* Corners */}
                    <View style={[styles.cornerSpatial, styles.cornerTL]} />
                    <View style={[styles.cornerSpatial, styles.cornerTR]} />
                    <View style={[styles.cornerSpatial, styles.cornerBL]} />
                    <View style={[styles.cornerSpatial, styles.cornerBR]} />

                    {/* Scan Line Animation */}
                    <Animated.View
                      style={[
                        styles.scanLine,
                        {
                          transform: [
                            {
                              translateY: scanLineAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [-120, 120],
                              }),
                            },
                          ],
                        },
                      ]}
                    />
                  </View>
                </View>

                {/* Scanning Indicator */}
                {isVerifying && (
                  <View style={styles.scanningIndicatorSpatial}>
                    <ActivityIndicator size="large" color="#00F5FF" />
                    <Text style={styles.scanningTextSpatial}>◢ ANALYSE MATRICE DE CODE ◣</Text>
                  </View>
                )}
              </View>

              {/* Info Box */}
              <View style={styles.infoBoxSpatial}>
                <Ionicons name="information-circle" size={18} color="#00F5FF" />
                <Text style={styles.infoTextSpatial}>
                  ▸ Positionnez le code QR dans le cadre pour détection auto
                </Text>
              </View>
            </View>
          )}

          {/* Manual Code Mode */}
          {inputMode === 'manual' && !verifiedVisitor && (
            <View style={styles.manualCardSpatial}>
              <View style={styles.manualHeaderSpatial}>
                <Ionicons name="keypad" size={24} color="#00F5FF" />
                <Text style={styles.cardTitleSpatial}>◆ SAISIE MANUELLE CODE ACCÈS ◆</Text>
              </View>

              <View style={styles.inputWrapper}>
                <Text style={styles.inputLabelSpatial}>▸ CODE D'ACCÈS</Text>
                <View style={styles.codeInputContainer}>
                  <Input
                    value={manualCode}
                    onChangeText={setManualCode}
                    placeholder="ABC123"
                    autoCapitalize="characters"
                    editable={!isVerifying}
                    style={styles.codeInputSpatial}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.verifyButtonSpatial,
                  (!manualCode.trim() || isVerifying) && styles.verifyButtonDisabled,
                ]}
                onPress={handleManualVerify}
                disabled={!manualCode.trim() || isVerifying}
              >
                <LinearGradient
                  colors={
                    !manualCode.trim() || isVerifying
                      ? ['#1A1B3D', '#0A0E27']
                      : ['#00F5FF', '#00D4FF']
                  }
                  style={styles.verifyButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  {isVerifying ? (
                    <ActivityIndicator size="small" color="#0A0E27" />
                  ) : (
                    <Ionicons name="checkmark-circle" size={20} color="#0A0E27" />
                  )}
                  <Text style={styles.verifyButtonText}>
                    {isVerifying ? 'VÉRIFICATION...' : 'VÉRIFIER CODE'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.infoBoxSpatial}>
                <Ionicons name="information-circle" size={18} color="#00F5FF" />
                <Text style={styles.infoTextSpatial}>
                  ▸ Entrez le code d'accès à 6 caractères fourni au visiteur
                </Text>
              </View>
            </View>
          )}

          {/* Visitor Info & Plate Number */}
          {verifiedVisitor && (
            <>
              {/* Success Banner - Spatial */}
              <Animated.View
                style={[
                  styles.successBannerSpatial,
                  {
                    transform: [{ scale: pulseAnim }],
                  },
                ]}
              >
                <LinearGradient
                  colors={['#00FF00', '#00DD00']}
                  style={styles.successBannerGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Ionicons name="checkmark-circle" size={32} color="#0A0E27" />
                  <View style={styles.successContent}>
                    <Text style={styles.successTitleSpatial}>● ACCÈS AUTORISÉ ●</Text>
                    <Text style={styles.successTextSpatial}>
                      ▸ Visiteur autorisé à entrer
                    </Text>
                  </View>
                </LinearGradient>
              </Animated.View>

              {/* Visitor Details - Spatial */}
              <View style={styles.visitorCardSpatial}>
                <View style={styles.cardHeaderSpatial}>
                  <Ionicons name="person" size={24} color="#00F5FF" />
                  <Text style={styles.cardTitleSpatial}>◆ INFORMATIONS VISITEUR ◆</Text>
                </View>

                <View style={styles.visitorInfoSpatial}>
                  <View style={styles.infoRowSpatial}>
                    <Text style={styles.infoLabelSpatial}>▸ NOM</Text>
                    <Text style={styles.infoValueSpatial}>{verifiedVisitor.name}</Text>
                  </View>

                  {verifiedVisitor.phone && (
                    <View style={styles.infoRowSpatial}>
                      <Text style={styles.infoLabelSpatial}>▸ TÉLÉPHONE</Text>
                      <Text style={styles.infoValueSpatial}>{verifiedVisitor.phone}</Text>
                    </View>
                  )}

                  <View style={styles.infoRowSpatial}>
                    <Text style={styles.infoLabelSpatial}>▸ CODE ACCÈS</Text>
                    <View style={styles.codeBadgeSpatial}>
                      <Text style={styles.codeBadgeTextSpatial}>{verifiedVisitor.accessCode}</Text>
                    </View>
                  </View>

                  <View style={styles.infoRowSpatial}>
                    <Text style={styles.infoLabelSpatial}>▸ STATUT</Text>
                    <View style={styles.statusBadgeSpatial}>
                      <Animated.View
                        style={[
                          styles.statusDotSpatial,
                          {
                            opacity: glowAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0.5, 1],
                            }),
                          },
                        ]}
                      />
                      <Text style={styles.statusTextSpatial}>
                        {verifiedVisitor.status === 'PENDING' ? 'EN ATTENTE' :
                         verifiedVisitor.status === 'CONFIRMED' ? 'CONFIRMÉ' :
                         verifiedVisitor.status}
                      </Text>
                    </View>
                  </View>

                  {verifiedVisitor.invitedByUser && (
                    <View style={styles.infoRowSpatial}>
                      <Text style={styles.infoLabelSpatial}>▸ HÔTE</Text>
                      <Text style={styles.infoValueSpatial}>
                        {verifiedVisitor.invitedByUser.name} - Unit {verifiedVisitor.invitedByUser.unitNumber}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Plate Number Input - Spatial */}
              <View style={styles.plateCardSpatial}>
                <View style={styles.cardHeaderSpatial}>
                  <Ionicons name="car" size={24} color="#00F5FF" />
                  <Text style={styles.cardTitleSpatial}>◆ ENREGISTREMENT VÉHICULE ◆</Text>
                </View>

                <View style={styles.inputWrapper}>
                  <Text style={styles.inputLabelSpatial}>▸ PLAQUE IMMATRICULATION *</Text>
                  <View style={styles.plateInputContainer}>
                    <Input
                      value={plateNumber}
                      onChangeText={(text) => {
                        setPlateNumber(text.toUpperCase());
                        setPlateError('');
                      }}
                      placeholder="AB-123-CD"
                      autoCapitalize="characters"
                      editable={!isCheckingIn}
                      error={plateError}
                      style={styles.plateInputSpatial}
                    />
                  </View>
                </View>

                <View style={styles.infoBoxSpatial}>
                  <Ionicons name="information-circle" size={18} color="#00F5FF" />
                  <Text style={styles.infoTextSpatial}>
                    ▸ Enregistrez la plaque pour déclencher l'ouverture de la barrière
                  </Text>
                </View>
              </View>

              {/* Actions - Spatial */}
              <View style={styles.footerSpatial}>
                <TouchableOpacity
                  style={[
                    styles.cancelButtonSpatial,
                    isCheckingIn && styles.buttonDisabled,
                  ]}
                  onPress={handleReset}
                  disabled={isCheckingIn}
                >
                  <View style={styles.cancelButtonInner}>
                    <Ionicons name="close-circle" size={20} color="#FF4444" />
                    <Text style={styles.cancelButtonTextSpatial}>ANNULER</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.submitButtonSpatial,
                    (!plateNumber.trim() || isCheckingIn) && styles.buttonDisabled,
                  ]}
                  onPress={handleCheckIn}
                  disabled={!plateNumber.trim() || isCheckingIn}
                >
                  <LinearGradient
                    colors={
                      !plateNumber.trim() || isCheckingIn
                        ? ['#1A1B3D', '#0A0E27']
                        : ['#00FF00', '#00DD00']
                    }
                    style={styles.submitButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {isCheckingIn ? (
                      <ActivityIndicator size="small" color="#0A0E27" />
                    ) : (
                      <Ionicons name="checkmark-done-circle" size={20} color="#0A0E27" />
                    )}
                    <Text style={styles.submitButtonText}>
                      {isCheckingIn ? 'TRAITEMENT...' : '● AUTORISER ENTRÉE ●'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Base
  safeArea: {
    flex: 1,
    backgroundColor: '#050815',
  },
  container: {
    flex: 1,
  },
  gradientBackground: {
    flex: 1,
  },

  // Cyberpunk Grid Overlay
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.1,
  },
  gridLineH: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: '#00F5FF',
  },
  gridLineV: {
    position: 'absolute',
    height: '100%',
    width: 1,
    backgroundColor: '#00F5FF',
  },

  // Spatial Header
  spatialHeader: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
  },
  holographicTitleBar: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    marginBottom: 16,
    alignItems: 'center',
  },
  holographicTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0A0E27',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },

  // Header Icon with Orbital Rings
  headerIconWrapper: {
    alignSelf: 'center',
    marginBottom: 16,
    width: 70,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconSpatial: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#0A0E27',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#00F5FF',
    shadowColor: '#00F5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 15,
  },
  orbitalRing1Wrapper: {
    position: 'absolute',
    width: 62,
    height: 62,
  },
  orbitalRing1: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1.5,
    borderColor: '#00F5FF',
    borderStyle: 'dashed',
  },
  orbitalRing2Wrapper: {
    position: 'absolute',
    width: 70,
    height: 70,
  },
  orbitalRing2: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 1,
    borderColor: '#00D4FF',
    borderStyle: 'dotted',
  },

  // Mode Toggle - Spatial
  modeToggleSpatial: {
    flexDirection: 'row',
    backgroundColor: 'rgba(10, 14, 39, 0.6)',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#00F5FF',
    padding: 4,
    gap: 4,
  },
  modeButtonSpatial: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  modeButtonSpatialActive: {
    backgroundColor: 'rgba(0, 245, 255, 0.15)',
    borderColor: '#00FF00',
    shadowColor: '#00FF00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
  },
  modeButtonTextSpatial: {
    fontSize: typography.fontSize.sm,
    fontWeight: '700',
    color: '#00F5FF',
    letterSpacing: 1,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
  modeButtonTextSpatialActive: {
    color: '#00FF00',
  },

  // Content
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing['2xl'],
  },

  // Scanner Card - Spatial
  scanCardSpatial: {
    backgroundColor: 'rgba(10, 14, 39, 0.4)',
    borderWidth: 2,
    borderColor: '#00F5FF',
    borderRadius: 12,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: '#00F5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  scanHeaderSpatial: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  scanTitleSpatial: {
    fontSize: 16,
    fontWeight: '800',
    color: '#00F5FF',
    letterSpacing: 1.5,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },

  // Camera Container - Spatial
  cameraContainerSpatial: {
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: spacing.md,
    backgroundColor: '#000000',
    borderWidth: 3,
    borderColor: '#00F5FF',
  },
  camera: {
    flex: 1,
  },
  scannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerFrameSpatial: {
    width: 240,
    height: 240,
    position: 'relative',
  },

  // Futuristic Corners
  cornerSpatial: {
    position: 'absolute',
    width: 30,
    height: 30,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#00F5FF',
    borderTopLeftRadius: 4,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: '#00F5FF',
    borderTopRightRadius: 4,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#00F5FF',
    borderBottomLeftRadius: 4,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: '#00F5FF',
    borderBottomRightRadius: 4,
  },

  // Scan Line Animation
  scanLine: {
    position: 'absolute',
    width: '100%',
    height: 2,
    backgroundColor: '#00FF00',
    shadowColor: '#00FF00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },

  // Scanning Indicator - Spatial
  scanningIndicatorSpatial: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5, 8, 21, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  scanningTextSpatial: {
    color: '#00F5FF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 2,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },

  // Manual Code Card - Spatial
  manualCardSpatial: {
    backgroundColor: 'rgba(10, 14, 39, 0.4)',
    borderWidth: 2,
    borderColor: '#00F5FF',
    borderRadius: 12,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: '#00F5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  manualHeaderSpatial: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  cardTitleSpatial: {
    fontSize: 16,
    fontWeight: '800',
    color: '#00F5FF',
    letterSpacing: 1.5,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
  inputWrapper: {
    marginBottom: spacing.md,
  },
  inputLabelSpatial: {
    fontSize: 12,
    fontWeight: '700',
    color: '#00F5FF',
    letterSpacing: 1,
    marginBottom: 8,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
  codeInputContainer: {
    borderWidth: 2,
    borderColor: '#00F5FF',
    borderRadius: 8,
    overflow: 'hidden',
  },
  codeInputSpatial: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  verifyButtonSpatial: {
    marginBottom: spacing.md,
    borderRadius: 8,
    overflow: 'hidden',
  },
  verifyButtonDisabled: {
    opacity: 0.5,
  },
  verifyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  verifyButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0A0E27',
    letterSpacing: 1.5,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },

  // Success Banner - Spatial
  successBannerSpatial: {
    borderRadius: 12,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    shadowColor: '#00FF00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
  },
  successBannerGradient: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.sm,
    alignItems: 'center',
  },
  successContent: {
    flex: 1,
  },
  successTitleSpatial: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0A0E27',
    letterSpacing: 2,
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
  successTextSpatial: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0A0E27',
    letterSpacing: 0.5,
  },

  // Visitor Card - Spatial
  visitorCardSpatial: {
    backgroundColor: 'rgba(10, 14, 39, 0.4)',
    borderWidth: 2,
    borderColor: '#00F5FF',
    borderRadius: 12,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: '#00F5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  cardHeaderSpatial: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 245, 255, 0.3)',
  },
  visitorInfoSpatial: {
    gap: spacing.md,
  },
  infoRowSpatial: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  infoLabelSpatial: {
    fontSize: 11,
    fontWeight: '700',
    color: '#00D4FF',
    letterSpacing: 1,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
  infoValueSpatial: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'right',
    flex: 1,
    marginLeft: spacing.md,
  },
  codeBadgeSpatial: {
    backgroundColor: 'rgba(0, 245, 255, 0.2)',
    borderWidth: 1,
    borderColor: '#00F5FF',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 6,
  },
  codeBadgeTextSpatial: {
    fontSize: 16,
    fontWeight: '900',
    color: '#00F5FF',
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    letterSpacing: 4,
    textShadowColor: '#00F5FF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  statusBadgeSpatial: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(0, 255, 0, 0.15)',
    borderWidth: 1,
    borderColor: '#00FF00',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusDotSpatial: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00FF00',
    shadowColor: '#00FF00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
  },
  statusTextSpatial: {
    fontSize: 11,
    fontWeight: '700',
    color: '#00FF00',
    letterSpacing: 1,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },

  // Plate Card - Spatial
  plateCardSpatial: {
    backgroundColor: 'rgba(10, 14, 39, 0.4)',
    borderWidth: 2,
    borderColor: '#00F5FF',
    borderRadius: 12,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: '#00F5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  plateInputContainer: {
    borderWidth: 2,
    borderColor: '#00F5FF',
    borderRadius: 8,
    overflow: 'hidden',
  },
  plateInputSpatial: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },

  // Info Box - Spatial
  infoBoxSpatial: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 245, 255, 0.1)',
    borderWidth: 1,
    borderColor: '#00F5FF',
    padding: spacing.md,
    borderRadius: 8,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  infoTextSpatial: {
    flex: 1,
    fontSize: 11,
    color: '#00D4FF',
    lineHeight: 16,
    letterSpacing: 0.5,
  },

  // Footer Actions - Spatial
  footerSpatial: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  cancelButtonSpatial: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#FF4444',
    borderRadius: 8,
    overflow: 'hidden',
  },
  cancelButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
    backgroundColor: 'rgba(255, 68, 68, 0.1)',
  },
  cancelButtonTextSpatial: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FF4444',
    letterSpacing: 1.5,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
  submitButtonSpatial: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0A0E27',
    letterSpacing: 2,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
  buttonDisabled: {
    opacity: 0.5,
  },

  // Loading/Error States - Spatial
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  loadingIcon: {
    marginBottom: 20,
  },
  loadingTextSpatial: {
    marginTop: spacing.md,
    fontSize: 14,
    fontWeight: '800',
    color: '#00F5FF',
    letterSpacing: 2,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
  errorIconContainer: {
    marginBottom: 20,
  },
  errorTitleSpatial: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FF4444',
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.md,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
  errorTextSpatial: {
    fontSize: 13,
    fontWeight: '600',
    color: '#00D4FF',
    textAlign: 'center',
    marginVertical: 4,
    letterSpacing: 0.5,
  },
});
