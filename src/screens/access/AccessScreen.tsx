import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { showAlert } from '@/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing } from '@/theme';
import { useAuth, useTranslation } from '@/hooks';

const ACCESS_POINTS = [
  { id: 'main', icon: 'business-outline' as const, color: '#16A34A' },
  { id: 'parking', icon: 'car-outline' as const, color: '#2563EB' },
  { id: 'building', icon: 'home-outline' as const, color: '#7C3AED' },
  { id: 'pool', icon: 'water-outline' as const, color: '#E8792B' },
];

const MOCK_ACTIVITY = [
  { id: '1', point: 'mainGate', type: 'entry' as const, time: '8:32 AM', day: 'today' },
  { id: '2', point: 'parkingGate', type: 'entry' as const, time: '8:33 AM', day: 'today' },
  { id: '3', point: 'mainGate', type: 'exit' as const, time: '6:15 PM', day: 'yesterday' },
  { id: '4', point: 'buildingDoor', type: 'entry' as const, time: '6:18 PM', day: 'yesterday' },
  { id: '5', point: 'poolArea', type: 'entry' as const, time: '3:00 PM', day: 'yesterday' },
];

export const AccessScreen = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [openingGate, setOpeningGate] = useState<string | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const qrGlow = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    // QR glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(qrGlow, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(qrGlow, { toValue: 0.3, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, [qrGlow]);

  const handleOpenGate = (gate: string) => {
    setOpeningGate(gate);
    // Pulse animation
    Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 0.92, duration: 100, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    setTimeout(() => {
      setOpeningGate(null);
      showAlert(t('common.success'), t('access.gateOpened'));
    }, 1200);
  };

  const unitNumber = user?.unitNumber || '352A';

  const accessPointNames: Record<string, string> = {
    main: t('access.mainGate'),
    parking: t('access.parkingGate'),
    building: t('access.buildingDoor'),
    pool: t('access.poolArea'),
  };

  const accessPointStatus: Record<string, { label: string; color: string }> = {
    main: { label: t('access.active'), color: '#16A34A' },
    parking: { label: t('access.active'), color: '#16A34A' },
    building: { label: t('access.active'), color: '#16A34A' },
    pool: { label: `${t('access.restricted')} · ${t('access.hoursOnly')}`, color: '#E8792B' },
  };

  const activityPointNames: Record<string, string> = {
    mainGate: t('access.mainGate'),
    parkingGate: t('access.parkingGate'),
    buildingDoor: t('access.buildingDoor'),
    poolArea: t('access.poolArea'),
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <LinearGradient
          colors={['#1B3A5C', '#234B73', '#2C5C8A']}
          style={styles.gradientHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <View style={styles.headerTitleRow}>
            <Ionicons name="key-outline" size={24} color="#FFFFFF" />
            <Text style={styles.headerTitle}>{t('access.title')}</Text>
          </View>
        </LinearGradient>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Section 1: Digital Key + Gate Buttons */}
          <View style={styles.digitalKeyCard}>
            {/* QR Code area */}
            <View style={styles.qrSection}>
              <Animated.View style={[styles.qrContainer, { opacity: qrGlow }]}>
                <View style={styles.qrOuter}>
                  <Ionicons name="qr-code" size={80} color="#1B3A5C" />
                </View>
              </Animated.View>
              <View style={styles.qrInfo}>
                <Text style={styles.digitalKeyTitle}>{t('access.myDigitalKey')}</Text>
                <Text style={styles.digitalKeyUnit}>Unit {unitNumber}</Text>
                <Text style={styles.digitalKeySub}>{t('access.scanToAccess')}</Text>
              </View>
            </View>

            {/* Gate Buttons */}
            <View style={styles.gateButtons}>
              <Animated.View style={[styles.gateButtonWrapper, openingGate === 'main' && { transform: [{ scale: pulseAnim }] }]}>
                <TouchableOpacity
                  style={[styles.gateButton, styles.mainGateButton]}
                  onPress={() => handleOpenGate('main')}
                  activeOpacity={0.7}
                  disabled={!!openingGate}
                >
                  {openingGate === 'main' ? (
                    <Ionicons name="lock-open" size={22} color="#FFFFFF" />
                  ) : (
                    <Ionicons name="lock-closed-outline" size={22} color="#FFFFFF" />
                  )}
                  <Text style={styles.gateButtonText}>{t('access.openMainGate')}</Text>
                </TouchableOpacity>
              </Animated.View>

              <Animated.View style={[styles.gateButtonWrapper, openingGate === 'parking' && { transform: [{ scale: pulseAnim }] }]}>
                <TouchableOpacity
                  style={[styles.gateButton, styles.parkingGateButton]}
                  onPress={() => handleOpenGate('parking')}
                  activeOpacity={0.7}
                  disabled={!!openingGate}
                >
                  {openingGate === 'parking' ? (
                    <Ionicons name="lock-open" size={22} color="#FFFFFF" />
                  ) : (
                    <Ionicons name="car-outline" size={22} color="#FFFFFF" />
                  )}
                  <Text style={styles.gateButtonText}>{t('access.openParkingGate')}</Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>

          {/* Section 2: Access Points */}
          <Text style={styles.sectionTitle}>{t('access.myAccessPoints')}</Text>
          <View style={styles.accessPointsCard}>
            {ACCESS_POINTS.map((point, index) => {
              const status = accessPointStatus[point.id];
              const isLast = index === ACCESS_POINTS.length - 1;
              return (
                <TouchableOpacity
                  key={point.id}
                  style={[styles.accessPointRow, !isLast && styles.accessPointBorder]}
                  activeOpacity={0.6}
                  onPress={() => showAlert(accessPointNames[point.id], `${status.label}`)}
                >
                  <View style={[styles.accessPointIcon, { backgroundColor: point.color + '15' }]}>
                    <Ionicons name={point.icon} size={22} color={point.color} />
                  </View>
                  <View style={styles.accessPointInfo}>
                    <Text style={styles.accessPointName}>{accessPointNames[point.id]}</Text>
                    <View style={styles.accessPointStatusRow}>
                      <View style={[styles.statusDot, { backgroundColor: status.color }]} />
                      <Text style={[styles.accessPointStatusText, { color: status.color }]}>
                        {status.label}
                      </Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.neutral[400]} />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Section 3: Recent Activity */}
          <Text style={styles.sectionTitle}>{t('access.recentActivity')}</Text>
          <View style={styles.activityCard}>
            {MOCK_ACTIVITY.map((item, index) => {
              const isEntry = item.type === 'entry';
              const isLast = index === MOCK_ACTIVITY.length - 1;
              const dayLabel = item.day === 'today' ? t('access.today') : t('access.yesterday');
              return (
                <View key={item.id} style={styles.activityRow}>
                  {/* Timeline */}
                  <View style={styles.timeline}>
                    <View style={[styles.timelineDot, { backgroundColor: isEntry ? '#16A34A' : '#EF4444' }]} />
                    {!isLast && <View style={styles.timelineLine} />}
                  </View>
                  {/* Content */}
                  <View style={[styles.activityContent, !isLast && styles.activityContentBorder]}>
                    <View style={styles.activityTop}>
                      <Text style={styles.activityPoint}>{activityPointNames[item.point]}</Text>
                      <View style={[styles.activityTypeBadge, { backgroundColor: isEntry ? '#DCFCE7' : '#FEE2E2' }]}>
                        <Ionicons
                          name={isEntry ? 'arrow-down-circle' : 'arrow-up-circle'}
                          size={12}
                          color={isEntry ? '#16A34A' : '#EF4444'}
                        />
                        <Text style={[styles.activityTypeText, { color: isEntry ? '#16A34A' : '#EF4444' }]}>
                          {isEntry ? t('access.entry') : t('access.exit')}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.activityTime}>{dayLabel} · {item.time}</Text>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={{ height: spacing.xl }} />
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
    backgroundColor: colors.background.surface,
  },
  gradientHeader: {
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingTop: 16,
  },

  // Section 1: Digital Key
  digitalKeyCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 5,
  },
  qrSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  qrContainer: {
    marginRight: spacing.lg,
  },
  qrOuter: {
    width: 110,
    height: 110,
    borderRadius: 16,
    backgroundColor: '#F0F4FF',
    borderWidth: 2,
    borderColor: '#1B3A5C20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrInfo: {
    flex: 1,
  },
  digitalKeyTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  digitalKeyUnit: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary[500],
    marginTop: 2,
  },
  digitalKeySub: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: 6,
    lineHeight: 16,
  },
  gateButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  gateButtonWrapper: {
    flex: 1,
  },
  gateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  mainGateButton: {
    backgroundColor: '#1B3A5C',
  },
  parkingGateButton: {
    backgroundColor: '#2563EB',
  },
  gateButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },

  // Section 2: Access Points
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  accessPointsCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  accessPointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  accessPointBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[100],
  },
  accessPointIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  accessPointInfo: {
    flex: 1,
  },
  accessPointName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  accessPointStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  accessPointStatusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
  },

  // Section 3: Recent Activity
  activityCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.md,
    paddingLeft: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  activityRow: {
    flexDirection: 'row',
  },
  timeline: {
    width: 32,
    alignItems: 'center',
    paddingTop: 4,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    zIndex: 1,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.neutral[200],
    marginTop: -1,
  },
  activityContent: {
    flex: 1,
    paddingBottom: 16,
    paddingLeft: 4,
  },
  activityContentBorder: {
    borderBottomWidth: 0,
  },
  activityTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityPoint: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  activityTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  activityTypeText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semibold,
  },
  activityTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: 3,
  },
});
