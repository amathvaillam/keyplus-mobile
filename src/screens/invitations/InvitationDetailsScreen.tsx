import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
  ActivityIndicator,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome } from '@expo/vector-icons';
import * as Clipboard from '@/utils/clipboard';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import ViewShot from 'react-native-view-shot';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import { Button, Card } from '@/components/common';
import { colors, typography, spacing } from '@/theme';
import { useInvitation, useInvitations } from '@/hooks';
import { InvitationsStackParamList } from '@/navigation/MainNavigator';

const { width } = Dimensions.get('window');

type InvitationDetailsRouteProp = RouteProp<InvitationsStackParamList, 'InvitationDetails'>;

export const InvitationDetailsScreen = () => {
  const route = useRoute<InvitationDetailsRouteProp>();
  const navigation = useNavigation();
  const { id } = route.params;

  const { invitation, isLoading } = useInvitation(id);
  const { extendInvitation, cancelInvitation, isExtending, isCancelling } = useInvitations();

  const [qrCodeRef, setQrCodeRef] = useState<any>(null);
  const viewShotRef = useRef<ViewShot>(null);

  // Animations pour effets futuristes
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animation de pulsation du QR code
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Animation de lueur néon
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Animation de rotation lente pour les cercles
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    ).start();

    // Animation scan line
    Animated.loop(
      Animated.timing(scanLineAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary[500]} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  if (!invitation) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Invitation non trouvée</Text>
        <Button title="Retour" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return { bg: colors.warning[100], text: colors.warning[700] };
      case 'ACTIVE':
        return { bg: colors.success[100], text: colors.success[700] };
      case 'USED':
        return { bg: colors.neutral[100], text: colors.neutral[600] };
      case 'EXPIRED':
        return { bg: colors.error[100], text: colors.error[700] };
      case 'CANCELLED':
        return { bg: colors.neutral[200], text: colors.neutral[500] };
      default:
        return { bg: colors.neutral[100], text: colors.neutral[600] };
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'Pending';
      case 'ACTIVE':
        return 'Active';
      case 'USED':
        return 'Utilisée';
      case 'EXPIRED':
        return 'Expirée';
      case 'CANCELLED':
        return 'Annulée';
      default:
        return status;
    }
  };

  const statusColors = getStatusColor(invitation.status);

  const handleCopyCode = () => {
    Clipboard.setString(invitation.accessCode);
    Alert.alert('Success', 'Code d\'accès copié dans le presse-papier');
  };

  const handleShareSMS = async () => {
    const plateInfo = invitation.vehiclePlateNumber ? `\nPlaque: ${invitation.vehiclePlateNumber}` : '';
    const message = `Hello ${invitation.visitorName},\n\nVotre code d'accès pour la visite du ${new Date(invitation.visitDate).toLocaleDateString('fr-FR')} est: ${invitation.accessCode}${plateInfo}\nHeure: ${invitation.visitTimeStart} - ${invitation.visitTimeEnd}\n\nMerci!`;

    try {
      await Share.share({
        message,
      });
    } catch (error) {
      Alert.alert('Error', 'Impossible de partager par SMS');
    }
  };

  const handleShareEmail = async () => {
    if (!viewShotRef.current) {
      Alert.alert('Error', 'La vue n\'est pas encore prête');
      return;
    }

    try {
      const uri = await viewShotRef.current.capture();
      const subject = 'Code d\'accès visiteur - KeyPlus Parking';

      const sharingAvailable = await Sharing.isAvailableAsync();
      if (sharingAvailable) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: subject,
          UTI: 'public.png',
        });
      } else {
        const plateInfo = invitation.vehiclePlateNumber ? `- Plaque: ${invitation.vehiclePlateNumber}\n` : '';
        const body = `Hello ${invitation.visitorName},\n\nVotre code d'accès pour la visite du ${new Date(invitation.visitDate).toLocaleDateString('fr-FR')} est: ${invitation.accessCode}\n\nDétails:\n${plateInfo}- Heure d'arrivée: ${invitation.visitTimeStart}\n- Heure de départ: ${invitation.visitTimeEnd}\n${invitation.notes ? `- Notes: ${invitation.notes}\n` : ''}\n\nVeuillez scanner le QR code ci-joint à l'entrée.\n\nMerci!`;
        await Share.share({
          message: `${subject}\n\n${body}`,
        });
      }
    } catch (error) {
      console.error('Error lors du partage par email:', error);
      Alert.alert('Error', 'Impossible de partager par email');
    }
  };

  const handleShareWhatsApp = async () => {
    if (!viewShotRef.current) {
      Alert.alert('Error', 'La vue n\'est pas encore prête');
      return;
    }

    try {
      const uri = await viewShotRef.current.capture();

      const sharingAvailable = await Sharing.isAvailableAsync();
      if (sharingAvailable) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: 'Partager via WhatsApp',
          UTI: 'public.png',
        });
      } else {
        const plateInfo = invitation.vehiclePlateNumber ? `\n🚗 Plaque: ${invitation.vehiclePlateNumber}` : '';
        const message = `👋 Hello ${invitation.visitorName},\n\n🔑 Votre code d'accès pour la visite du ${new Date(invitation.visitDate).toLocaleDateString('fr-FR')} est: *${invitation.accessCode}*${plateInfo}\n⏰ Heure: ${invitation.visitTimeStart} - ${invitation.visitTimeEnd}\n\n📱 Scannez le QR code ci-joint à l'entrée.\n\nMerci! ✅`;
        await Share.share({
          message,
        });
      }
    } catch (error) {
      console.error('Error lors du partage par WhatsApp:', error);
      Alert.alert('Error', 'Impossible de partager par WhatsApp');
    }
  };

  const handleExtend = () => {
    Alert.alert(
      'Prolonger l\'invitation',
      'Voulez-vous prolonger cette invitation de 2 heures?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Prolonger',
          onPress: async () => {
            try {
              await extendInvitation(id, 2);
              Alert.alert('Success', 'Invitation prolongée de 2 heures');
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Impossible de prolonger l\'invitation');
            }
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel l\'invitation',
      'Êtes-vous sûr de vouloir annuler cette invitation? Cette action est irréversible.',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui, annuler',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelInvitation(id);
              Alert.alert('Success', 'Invitation annulée', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Impossible d\'annuler l\'invitation');
            }
          },
        },
      ]
    );
  };

  const canModify = invitation.status === 'PENDING' || invitation.status === 'ACTIVE';
  const visitDate = new Date(invitation.visitDate);
  const isToday = visitDate.toDateString() === new Date().toDateString();

  return (
    <ScrollView style={styles.container}>
      {/* Header Spatial avec Status */}
      <LinearGradient
        colors={['#0A0E27', '#1A1B3D', '#0F1629']}
        style={styles.spatialHeader}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Grille de fond */}
        <View style={styles.headerGrid}>
          {[...Array(4)].map((_, i) => (
            <View key={`hg-${i}`} style={[styles.headerGridLine, { top: i * 30 }]} />
          ))}
        </View>

        {/* Bouton Retour */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <LinearGradient
            colors={['#00F5FF20', '#00D4FF30', '#00F5FF20']}
            style={styles.backButtonGradient}
          >
            <FontAwesome name="arrow-left" size={18} color="#00F5FF" />
          </LinearGradient>
        </TouchableOpacity>

        {/* Titre de mission */}
        <View style={styles.missionHeader}>
          <Text style={styles.missionCode}>MISSION ID: {invitation.id.slice(0, 8).toUpperCase()}</Text>
          <View style={styles.statusContainer}>
            <LinearGradient
              colors={['#00F5FF', '#00D4FF']}
              style={styles.statusGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.statusLabel}>STATUS</Text>
            </LinearGradient>
            <View style={styles.statusValueBox}>
              <View style={styles.statusDotPulse} />
              <Text style={styles.statusValue}>{getStatusLabel(invitation.status).toUpperCase()}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* QR Code Futuriste - Design Spatial */}
      {canModify && (
        <View style={styles.futuristicQrSection}>
          {/* Fond cosmique avec gradient */}
          <LinearGradient
            colors={['#0A0E27', '#1A1B3D', '#0A0E27']}
            style={styles.cosmicBackground}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Grille cyberpunk de fond */}
            <View style={styles.gridOverlay}>
              {[...Array(8)].map((_, i) => (
                <View key={`h-${i}`} style={[styles.gridLineH, { top: i * 60 }]} />
              ))}
              {[...Array(5)].map((_, i) => (
                <View key={`v-${i}`} style={[styles.gridLineV, { left: i * (width / 5) }]} />
              ))}
            </View>

            {/* Cercles orbitaux animés */}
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

            {/* Titre holographique */}
            <View style={styles.holographicHeader}>
              <LinearGradient
                colors={['#00F5FF', '#00D4FF', '#00F5FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.holographicTitleGradient}
              >
                <Text style={styles.holographicTitle}>◢ ACCESS QUANTUM CODE ◣</Text>
              </LinearGradient>
              <View style={styles.scanIndicator}>
                <Text style={styles.scanText}>● SCANNING ENABLED</Text>
              </View>
            </View>

            {/* Container QR avec effet holographique */}
            <View style={styles.qrHologramContainer}>
              {/* Coins futuristes */}
              <View style={styles.cornerTL} />
              <View style={styles.cornerTR} />
              <View style={styles.cornerBL} />
              <View style={styles.cornerBR} />

              {/* Lueur néon animée */}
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

              {/* QR Code avec animation de pulsation */}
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
                  style={styles.qrGradientBg}
                >
                  <QRCode
                    value={invitation.accessCode}
                    size={220}
                    backgroundColor="#FFFFFF"
                    color="#000000"
                    getRef={(ref) => setQrCodeRef(ref)}
                  />
                </LinearGradient>
              </Animated.View>

              {/* Ligne de scan animée */}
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

              {/* Données hexadécimales défilantes */}
              <View style={styles.hexDataOverlay}>
                <Text style={styles.hexText}>0xA7F...</Text>
              </View>
            </View>

            {/* Code PIN avec design futuriste */}
            <View style={styles.pinContainer}>
              <Text style={styles.pinLabel}>⬢ SECURITY PIN ⬢</Text>
              <TouchableOpacity onPress={handleCopyCode} style={styles.pinCodeBox}>
                <LinearGradient
                  colors={['#00F5FF15', '#00D4FF25', '#00F5FF15']}
                  style={styles.pinGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.pinCode}>{invitation.accessCode}</Text>
                  <Text style={styles.pinCopyHint}>⚡ TAP TO COPY</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Instructions avec effet néon */}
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

            {/* Indicateur de validité */}
            <View style={styles.validityIndicator}>
              <View style={styles.validityDot} />
              <Text style={styles.validityText}>CODE VALID • EXPIRES {invitation.visitTimeEnd}</Text>
            </View>
          </LinearGradient>
        </View>
      )}


      {/* Visitor Details - Design Spatial */}
      <View style={styles.dataPanel}>
        <LinearGradient
          colors={['#0A0E2710', '#1A1B3D20', '#0A0E2710']}
          style={styles.dataPanelGradient}
        >
          {/* Header du panneau */}
          <View style={styles.panelHeader}>
            <View style={styles.panelHeaderLine} />
            <Text style={styles.panelTitle}>◆ Visitor information ◆</Text>
            <View style={styles.panelHeaderLine} />
          </View>

          {/* Données visiteur */}
          <View style={styles.dataMatrix}>
            {/* Nom */}
            <View style={styles.dataRow}>
              <View style={styles.dataLabel}>
                <Text style={styles.dataIcon}>👤</Text>
                <Text style={styles.dataKey}>Nom</Text>
              </View>
              <Text style={styles.dataValue}>{invitation.visitorName}</Text>
            </View>

            {/* Phone */}
            {invitation.phone && (
              <View style={styles.dataRow}>
                <View style={styles.dataLabel}>
                  <Text style={styles.dataIcon}>📱</Text>
                  <Text style={styles.dataKey}>Téléphone</Text>
                </View>
                <Text style={[styles.dataValue, styles.techFont]}>{invitation.phone}</Text>
              </View>
            )}

            {/* Email */}
            {invitation.email && (
              <View style={styles.dataRow}>
                <View style={styles.dataLabel}>
                  <Text style={styles.dataIcon}>✉️</Text>
                  <Text style={styles.dataKey}>Email</Text>
                </View>
                <Text style={[styles.dataValue, styles.techFont]}>{invitation.email}</Text>
              </View>
            )}

            {/* Plaque */}
            {invitation.vehiclePlateNumber && (
              <View style={styles.dataRow}>
                <View style={styles.dataLabel}>
                  <Text style={styles.dataIcon}>🚗</Text>
                  <Text style={styles.dataKey}>Véhicule</Text>
                </View>
                <View style={styles.plateContainer}>
                  <Text style={styles.plateValue}>{invitation.vehiclePlateNumber}</Text>
                </View>
              </View>
            )}

            {/* Séparateur */}
            <View style={styles.dataDivider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>Informations de visite</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Date */}
            <View style={styles.dataRow}>
              <View style={styles.dataLabel}>
                <Text style={styles.dataIcon}>📅</Text>
                <Text style={styles.dataKey}>Date</Text>
              </View>
              <Text style={styles.dataValue}>
                {isToday ? 'Aujourd\'hui' : visitDate.toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                })}
              </Text>
            </View>

            {/* Horaires */}
            <View style={styles.dataRow}>
              <View style={styles.dataLabel}>
                <Text style={styles.dataIcon}>🕐</Text>
                <Text style={styles.dataKey}>Horaires</Text>
              </View>
              <Text style={[styles.dataValue, styles.techFont]}>
                {invitation.visitTimeStart} - {invitation.visitTimeEnd}
              </Text>
            </View>

            {/* Durée */}
            {invitation.expectedDuration && (
              <View style={styles.dataRow}>
                <View style={styles.dataLabel}>
                  <Text style={styles.dataIcon}>⏱️</Text>
                  <Text style={styles.dataKey}>Durée</Text>
                </View>
                <Text style={styles.dataValue}>{invitation.expectedDuration}h</Text>
              </View>
            )}

            {/* Place */}
            {invitation.parkingSpot && (
              <View style={styles.dataRow}>
                <View style={styles.dataLabel}>
                  <Text style={styles.dataIcon}>🅿️</Text>
                  <Text style={styles.dataKey}>Place</Text>
                </View>
                <Text style={styles.dataValue}>{invitation.parkingSpot.spotNumber}</Text>
              </View>
            )}

            {/* Notes */}
            {invitation.notes && (
              <>
                <View style={styles.dataDivider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>Notes</Text>
                  <View style={styles.dividerLine} />
                </View>
                <View style={styles.notesBox}>
                  <Text style={styles.notesContent}>{invitation.notes}</Text>
                </View>
              </>
            )}
          </View>
        </LinearGradient>
      </View>

      {/* Share Actions - Design Spatial */}
      {canModify && (
        <View style={styles.sharePanel}>
          <View style={styles.sharePanelHeader}>
            <View style={styles.shareHeaderLine} />
            <Text style={styles.sharePanelTitle}>◆ Partager l'invitation ◆</Text>
            <View style={styles.shareHeaderLine} />
          </View>

          <View style={styles.transmissionGrid}>
            <TouchableOpacity style={styles.transmissionButton} onPress={handleShareSMS}>
              <LinearGradient
                colors={['#00F5FF15', '#00D4FF25', '#00F5FF15']}
                style={styles.transmissionGradient}
              >
                <FontAwesome name="comment" size={24} color="#00F5FF" style={{ marginBottom: spacing.xs }} />
                <Text style={styles.transmissionLabel}>SMS</Text>
                <Text style={styles.transmissionSub}>Message</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.transmissionButton} onPress={handleShareEmail}>
              <LinearGradient
                colors={['#00F5FF15', '#00D4FF25', '#00F5FF15']}
                style={styles.transmissionGradient}
              >
                <FontAwesome name="envelope" size={24} color="#00F5FF" style={{ marginBottom: spacing.xs }} />
                <Text style={styles.transmissionLabel}>Email</Text>
                <Text style={styles.transmissionSub}>Courriel</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.transmissionButton} onPress={handleShareWhatsApp}>
              <LinearGradient
                colors={['#00F5FF15', '#00D4FF25', '#00F5FF15']}
                style={styles.transmissionGradient}
              >
                <FontAwesome name="whatsapp" size={24} color="#00F5FF" style={{ marginBottom: spacing.xs }} />
                <Text style={styles.transmissionLabel}>WhatsApp</Text>
                <Text style={styles.transmissionSub}>Messagerie</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Actions - Design Futuriste */}
      {canModify && (
        <View style={styles.commandPanel}>
          {/* Bouton Prolonger */}
          <View style={styles.actionCard}>
            <LinearGradient
              colors={['#0A0E2710', '#1A1B3D20', '#0A0E2710']}
              style={styles.actionCardGradient}
            >
              <View style={styles.actionHeader}>
                <View style={styles.actionHeaderLine} />
                <Text style={styles.actionTitle}>◆ Action rapide ◆</Text>
                <View style={styles.actionHeaderLine} />
              </View>

              <TouchableOpacity
                style={[styles.actionButton, styles.extendButton, isExtending && styles.actionButtonDisabled]}
                onPress={handleExtend}
                disabled={isExtending}
              >
                <LinearGradient
                  colors={isExtending ? ['#33415515', '#47556925', '#33415515'] : ['#00F5FF15', '#00D4FF25', '#00F5FF15']}
                  style={styles.actionButtonGradient}
                >
                  <View style={styles.actionButtonContent}>
                    <FontAwesome
                      name={isExtending ? "spinner" : "clock-o"}
                      size={28}
                      color={isExtending ? "#64748B" : "#00F5FF"}
                      style={{ marginBottom: spacing.xs }}
                    />
                    <Text style={[styles.actionLabel, isExtending && styles.actionLabelDisabled]}>
                      {isExtending ? 'En cours...' : 'Prolonger de 2h'}
                    </Text>
                    <Text style={[styles.actionSubLabel, isExtending && styles.actionSubLabelDisabled]}>
                      Ajouter du temps
                    </Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>
          </View>

          {/* Bouton Cancel */}
          <View style={styles.actionCard}>
            <LinearGradient
              colors={['#0A0E2710', '#1A1B3D20', '#0A0E2710']}
              style={styles.actionCardGradient}
            >
              <View style={styles.actionHeader}>
                <View style={styles.actionHeaderLine} />
                <Text style={styles.actionTitleDanger}>◆ Zone de danger ◆</Text>
                <View style={styles.actionHeaderLine} />
              </View>

              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton, isCancelling && styles.actionButtonDisabled]}
                onPress={handleCancel}
                disabled={isCancelling}
              >
                <LinearGradient
                  colors={isCancelling ? ['#33415515', '#47556925', '#33415515'] : ['#FF444415', '#FF224425', '#FF444415']}
                  style={styles.actionButtonGradient}
                >
                  <View style={styles.actionButtonContent}>
                    <FontAwesome
                      name={isCancelling ? "spinner" : "times-circle"}
                      size={28}
                      color={isCancelling ? "#64748B" : "#FF4444"}
                      style={{ marginBottom: spacing.xs }}
                    />
                    <Text style={[styles.actionLabelDanger, isCancelling && styles.actionLabelDisabled]}>
                      {isCancelling ? 'Annulation...' : 'Cancel l\'invitation'}
                    </Text>
                    <Text style={[styles.actionSubLabelDanger, isCancelling && styles.actionSubLabelDisabled]}>
                      Action irréversible
                    </Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      )}

      <View style={styles.bottomSpacer} />

      {/* Vue cachée pour le partage - capturée par ViewShot */}
      <ViewShot
        ref={viewShotRef}
        options={{ format: 'png', quality: 1.0 }}
        style={styles.shareView}
      >
        <View style={styles.shareCard}>
          {/* Header */}
          <View style={styles.shareHeader}>
            <Text style={styles.shareTitle}>KeyPlus Parking</Text>
            <Text style={styles.shareSubtitle}>Code d'accès visiteur</Text>
          </View>

          {/* QR Code */}
          <View style={styles.shareQrContainer}>
            <QRCode
              value={invitation.accessCode}
              size={200}
              backgroundColor="#FFFFFF"
              color="#000000"
            />
          </View>

          {/* Code d'accès */}
          <View style={styles.shareCodeSection}>
            <Text style={styles.shareCodeLabel}>CODE D'ACCÈS</Text>
            <Text style={styles.shareCodeValue}>{invitation.accessCode}</Text>
          </View>

          {/* Informations visiteur */}
          <View style={styles.shareInfoSection}>
            <View style={styles.shareInfoRow}>
              <Text style={styles.shareInfoLabel}>Visiteur:</Text>
              <Text style={styles.shareInfoValue}>{invitation.visitorName}</Text>
            </View>

            <View style={styles.shareInfoRow}>
              <Text style={styles.shareInfoLabel}>Date:</Text>
              <Text style={styles.shareInfoValue}>
                {new Date(invitation.visitDate).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                })}
              </Text>
            </View>

            <View style={styles.shareInfoRow}>
              <Text style={styles.shareInfoLabel}>Horaire:</Text>
              <Text style={styles.shareInfoValue}>
                {invitation.visitTimeStart} - {invitation.visitTimeEnd}
              </Text>
            </View>

            {invitation.vehiclePlateNumber && (
              <View style={styles.shareInfoRow}>
                <Text style={styles.shareInfoLabel}>Véhicule:</Text>
                <Text style={styles.shareInfoValue}>{invitation.vehiclePlateNumber}</Text>
              </View>
            )}
          </View>

          {/* Footer */}
          <View style={styles.shareFooter}>
            <Text style={styles.shareFooterText}>
              Présentez ce QR code à l'entrée
            </Text>
          </View>
        </View>
      </ViewShot>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050815', // Fond spatial très sombre
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background.primary,
  },
  errorTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.lg,
  },

  // ========== STYLES FUTURISTES POUR QR CODE ==========
  futuristicQrSection: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.lg,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#00F5FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  cosmicBackground: {
    padding: spacing.xl,
    paddingVertical: spacing['2xl'],
  },

  // Grille cyberpunk
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#00F5FF',
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: '#00F5FF',
  },

  // Cercles orbitaux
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
    borderColor: '#00F5FF30',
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
    borderColor: '#FF00FF20',
    borderStyle: 'dashed',
  },

  // Header holographique
  holographicHeader: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    zIndex: 10,
  },
  holographicTitleGradient: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  holographicTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0A0E27',
    letterSpacing: 2,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  scanIndicator: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scanText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#00FF00',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },

  // Container QR holographique
  qrHologramContainer: {
    alignSelf: 'center',
    width: 280,
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: spacing.xl,
    position: 'relative',
  },

  // Coins futuristes
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 40,
    height: 40,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#00F5FF',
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
    borderColor: '#00F5FF',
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
    borderColor: '#00F5FF',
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
    borderColor: '#00F5FF',
    borderBottomRightRadius: 4,
  },

  // Lueur néon
  neonGlow: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#00F5FF',
    shadowColor: '#00F5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 30,
  },

  // QR Code wrapper
  qrCodeWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#00F5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  qrGradientBg: {
    padding: spacing.md,
    borderRadius: 16,
  },

  // Ligne de scan
  scanLine: {
    position: 'absolute',
    width: '100%',
    height: 2,
    backgroundColor: '#00FF00',
    shadowColor: '#00FF00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },

  // Données hexadécimales
  hexDataOverlay: {
    position: 'absolute',
    bottom: -30,
    right: 0,
  },
  hexText: {
    fontSize: 10,
    fontFamily: 'monospace',
    color: '#00F5FF',
    opacity: 0.6,
    letterSpacing: 2,
  },

  // Container PIN futuriste
  pinContainer: {
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  pinLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#00F5FF',
    letterSpacing: 3,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
  },
  pinCodeBox: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#00F5FF50',
  },
  pinGradient: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  pinCode: {
    fontSize: 36,
    fontWeight: '900',
    color: '#00F5FF',
    fontFamily: 'monospace',
    letterSpacing: 8,
    textShadowColor: '#00F5FF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  pinCopyHint: {
    fontSize: 10,
    fontWeight: '700',
    color: '#00F5FF80',
    marginTop: spacing.sm,
    letterSpacing: 2,
  },

  // Instructions panel
  instructionsPanel: {
    backgroundColor: '#FFFFFF08',
    borderRadius: 12,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#00F5FF30',
    marginBottom: spacing.lg,
  },
  instructionLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  instructionIcon: {
    fontSize: 14,
    color: '#00F5FF',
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

  // Indicateur de validité
  validityIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    backgroundColor: '#00FF0015',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00FF0030',
  },
  validityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00FF00',
    marginRight: spacing.sm,
    shadowColor: '#00FF00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
  },
  validityText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#00FF00',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  // ========== FIN STYLES FUTURISTES QR CODE ==========

  // ========== HEADER SPATIAL ==========
  spatialHeader: {
    paddingTop: 60,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    position: 'relative',
  },
  headerGrid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    opacity: 0.15,
  },
  headerGridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#00F5FF',
  },

  // Bouton Retour
  backButton: {
    position: 'absolute',
    top: 50,
    left: spacing.lg,
    zIndex: 20,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#00F5FF50',
  },
  backButtonGradient: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },

  missionHeader: {
    zIndex: 10,
  },
  missionCode: {
    fontSize: 10,
    fontWeight: '600',
    color: '#00F5FF70',
    letterSpacing: 2,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusGradient: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '900',
    color: '#0A0E27',
    letterSpacing: 2,
  },
  statusValueBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF10',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#00F5FF30',
  },
  statusDotPulse: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00FF00',
    marginRight: spacing.sm,
    shadowColor: '#00FF00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  statusValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },

  // ========== DATA PANEL ==========
  dataPanel: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#00F5FF30',
    overflow: 'hidden',
    backgroundColor: '#0A0E2710',
  },
  dataPanelGradient: {
    padding: spacing.lg,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  panelHeaderLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#00F5FF50',
  },
  panelTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#00F5FF',
    letterSpacing: 0.5,
  },
  dataMatrix: {
    gap: spacing.md,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#00F5FF15',
  },
  dataLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dataIcon: {
    fontSize: 16,
  },
  dataKey: {
    fontSize: 13,
    fontWeight: '600',
    color: '#00F5FF',
    letterSpacing: 0,
  },
  dataValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  techFont: {
    fontFamily: 'monospace',
  },
  plateContainer: {
    backgroundColor: '#00F5FF15',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#00F5FF50',
  },
  plateValue: {
    fontSize: 14,
    fontWeight: '900',
    color: '#00F5FF',
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  dataDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#00F5FF30',
  },
  dividerText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#00F5FF60',
    letterSpacing: 1.5,
  },
  notesBox: {
    backgroundColor: '#FFFFFF08',
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00F5FF20',
  },
  notesContent: {
    fontSize: 12,
    color: '#FFFFFF90',
    lineHeight: 18,
    fontStyle: 'italic',
  },

  // ========== SHARE PANEL ==========
  sharePanel: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#00F5FF30',
    backgroundColor: '#0A0E2710',
  },
  sharePanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  shareHeaderLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#00F5FF50',
  },
  sharePanelTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#00F5FF',
    letterSpacing: 0.5,
  },
  transmissionGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  transmissionButton: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00F5FF50',
    overflow: 'hidden',
  },
  transmissionGradient: {
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
  },
  transmissionIcon: {
    fontSize: 24,
    color: '#00F5FF',
    marginBottom: spacing.xs,
  },
  transmissionLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#00F5FF',
    letterSpacing: 0.5,
  },
  transmissionSub: {
    fontSize: 10,
    fontWeight: '500',
    color: '#00F5FF80',
    letterSpacing: 0,
  },

  // ========== COMMAND PANEL (ACTION CARDS) ==========
  commandPanel: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.lg,
    gap: spacing.lg,
  },

  // Action Card Container
  actionCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#00F5FF30',
    overflow: 'hidden',
    backgroundColor: '#0A0E2710',
  },
  actionCardGradient: {
    padding: spacing.lg,
  },

  // Action Header
  actionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  actionHeaderLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#00F5FF50',
  },
  actionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#00F5FF',
    letterSpacing: 0.5,
  },
  actionTitleDanger: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FF4444',
    letterSpacing: 0.5,
  },

  // Action Button
  actionButton: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  extendButton: {
    borderColor: '#00F5FF50',
  },
  cancelButton: {
    borderColor: '#FF444450',
  },
  actionButtonDisabled: {
    opacity: 0.6,
  },
  actionButtonGradient: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  actionButtonContent: {
    alignItems: 'center',
    gap: spacing.xs,
  },

  // Action Labels
  actionLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: '#00F5FF',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  actionLabelDanger: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FF4444',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  actionLabelDisabled: {
    color: '#64748B',
  },
  actionSubLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: '#00F5FF80',
    letterSpacing: 0,
  },
  actionSubLabelDanger: {
    fontSize: 10,
    fontWeight: '500',
    color: '#FF444480',
    letterSpacing: 0,
  },
  actionSubLabelDisabled: {
    color: '#64748B80',
  },

  bottomSpacer: {
    height: spacing.xl,
  },

  // ========== SHARE VIEW (cachée, capturée par ViewShot) ==========
  shareView: {
    position: 'absolute',
    left: -10000, // Cachée hors écran
    top: 0,
  },
  shareCard: {
    width: 350,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#10b981',
  },
  shareHeader: {
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#10b981',
    paddingBottom: 15,
  },
  shareTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#10b981',
    marginBottom: 5,
  },
  shareSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  shareQrContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    marginBottom: 20,
  },
  shareCodeSection: {
    alignItems: 'center',
    backgroundColor: '#10b98110',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#10b981',
  },
  shareCodeLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
    marginBottom: 5,
  },
  shareCodeValue: {
    fontSize: 28,
    fontWeight: '900',
    color: '#10b981',
    fontFamily: 'monospace',
    letterSpacing: 3,
  },
  shareInfoSection: {
    marginBottom: 20,
  },
  shareInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  shareInfoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  shareInfoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
  },
  shareFooter: {
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 2,
    borderTopColor: '#10b981',
  },
  shareFooterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    textAlign: 'center',
  },
});
