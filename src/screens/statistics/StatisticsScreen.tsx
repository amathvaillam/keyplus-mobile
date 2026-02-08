import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  SafeAreaView,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { USE_NATIVE_DRIVER } from '@/utils/animation';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { spacing } from '@/theme';
import { Svg, Circle, Path, Line, Text as SvgText, G, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { useQuery } from '@tanstack/react-query';
import { parkingService } from '@/services/parking.service';

const { width } = Dimensions.get('window');

export const StatisticsScreen = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  // Animations
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  // Fetch statistics
  const { data: stats, isLoading, refetch } = useQuery({
    queryKey: ['resident-statistics'],
    queryFn: async () => {
      const response = await parkingService.getResidentStatistics();
      return response.data;
    },
  });

  useEffect(() => {
    // Rotating orbital circles
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 30000,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    ).start();

    // Pulsing animation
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
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Render circular progress chart
  const renderCircularChart = (percentage: number, size = 160) => {
    const radius = size / 2 - 10;
    const strokeWidth = 12;
    const circumference = 2 * Math.PI * radius;
    const progress = (percentage / 100) * circumference;

    return (
      <View style={styles.circularChartContainer}>
        <Svg width={size} height={size}>
          {/* Background circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#10b98120"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* Progress circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#10b981"
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
          {/* Center text */}
          <SvgText
            x={size / 2}
            y={size / 2 - 10}
            textAnchor="middle"
            fontSize="32"
            fontWeight="900"
            fill="#10b981"
          >
            {percentage.toFixed(0)}%
          </SvgText>
          <SvgText
            x={size / 2}
            y={size / 2 + 15}
            textAnchor="middle"
            fontSize="10"
            fill="#10b98180"
            letterSpacing="1"
          >
            OCCUPATION
          </SvgText>
        </Svg>
      </View>
    );
  };

  // Render trend line chart
  const renderTrendChart = () => {
    if (!stats?.trends?.sessionsByWeek?.length) return null;

    const chartWidth = width - 64;
    const chartHeight = 120;
    const padding = 20;
    const maxValue = Math.max(...stats.trends.sessionsByWeek.map((d: any) => d.count), 1);

    // Calculate points
    const points = stats.trends.sessionsByWeek.map((data: any, index: number) => {
      const x = padding + (index / (stats.trends.sessionsByWeek.length - 1)) * (chartWidth - 2 * padding);
      const y = chartHeight - padding - ((data.count / maxValue) * (chartHeight - 2 * padding));
      return { x, y, value: data.count };
    });

    // Create path
    let pathD = '';
    points.forEach((point: any, index: number) => {
      if (index === 0) {
        pathD += `M ${point.x} ${point.y}`;
      } else {
        // Smooth curve
        const prevPoint = points[index - 1];
        const cpX = (prevPoint.x + point.x) / 2;
        pathD += ` Q ${cpX} ${prevPoint.y}, ${point.x} ${point.y}`;
      }
    });

    // Create gradient fill path
    const fillPathD = pathD + ` L ${points[points.length - 1].x} ${chartHeight} L ${points[0].x} ${chartHeight} Z`;

    return (
      <View style={styles.trendChartContainer}>
        <Svg width={chartWidth} height={chartHeight}>
          <Defs>
            <SvgLinearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
              <Stop offset="100%" stopColor="#10b981" stopOpacity="0.05" />
            </SvgLinearGradient>
          </Defs>

          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map((i) => (
            <Line
              key={i}
              x1={padding}
              y1={padding + (i * (chartHeight - 2 * padding) / 4)}
              x2={chartWidth - padding}
              y2={padding + (i * (chartHeight - 2 * padding) / 4)}
              stroke="#10b98110"
              strokeWidth="1"
            />
          ))}

          {/* Gradient fill */}
          <Path
            d={fillPathD}
            fill="url(#chartGradient)"
          />

          {/* Line */}
          <Path
            d={pathD}
            stroke="#10b981"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {points.map((point: any, index: number) => (
            <G key={index}>
              <Circle
                cx={point.x}
                cy={point.y}
                r="5"
                fill="#050815"
                stroke="#10b981"
                strokeWidth="2"
              />
              <Circle
                cx={point.x}
                cy={point.y}
                r="3"
                fill="#10b981"
              />
            </G>
          ))}

          {/* Week labels */}
          {points.map((point: any, index: number) => (
            <SvgText
              key={index}
              x={point.x}
              y={chartHeight - 5}
              textAnchor="middle"
              fontSize="9"
              fill="#10b98170"
            >
              S{index + 1}
            </SvgText>
          ))}
        </Svg>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Cosmic Background */}
        <View style={styles.cosmicBackground}>
          <Animated.View
            style={[
              styles.orbitalRing1,
              { transform: [{ rotate: spin }] },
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
              <Text style={styles.missionCode}>ANALYTICS MATRIX</Text>
              <View style={styles.titleRow}>
                <Text style={styles.headerTitle}>◢ STATISTIQUES ◣</Text>
              </View>
              <View style={styles.countBadge}>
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
                <Text style={styles.countText}>TEMPS RÉEL</Text>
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
          {isLoading && !refreshing ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#10b981" />
              <Text style={styles.loadingText}>Analysing data matrix...</Text>
            </View>
          ) : stats?.thisMonth && stats?.residence && stats?.allTime ? (
            <>
              {/* Main Stats Grid - Big Numbers */}
              <View style={styles.mainStatsGrid}>
                {/* This Month Sessions */}
                <View style={styles.statCard}>
                  <LinearGradient
                    colors={['#0A0E2715', '#1A1B3D25', '#0A0E2715']}
                    style={styles.statCardGradient}
                  >
                    <View style={styles.statCardHeader}>
                      <Ionicons name="calendar" size={20} color="#10b981" />
                      <Text style={styles.statLabel}>CE MOIS</Text>
                    </View>
                    <Text style={styles.statValue}>{stats.thisMonth?.sessions ?? 0}</Text>
                    <Text style={styles.statUnit}>SESSIONS</Text>
                    <View style={styles.cardCornerTL} />
                    <View style={styles.cardCornerBR} />
                  </LinearGradient>
                </View>

                {/* Total Hours */}
                <View style={styles.statCard}>
                  <LinearGradient
                    colors={['#0A0E2715', '#1A1B3D25', '#0A0E2715']}
                    style={styles.statCardGradient}
                  >
                    <View style={styles.statCardHeader}>
                      <Ionicons name="time" size={20} color="#10b981" />
                      <Text style={styles.statLabel}>HEURES</Text>
                    </View>
                    <Text style={styles.statValue}>{stats.thisMonth?.totalHours ?? 0}</Text>
                    <Text style={styles.statUnit}>H TOTALES</Text>
                    <View style={styles.cardCornerTL} />
                    <View style={styles.cardCornerBR} />
                  </LinearGradient>
                </View>

                {/* Average Duration */}
                <View style={styles.statCard}>
                  <LinearGradient
                    colors={['#0A0E2715', '#1A1B3D25', '#0A0E2715']}
                    style={styles.statCardGradient}
                  >
                    <View style={styles.statCardHeader}>
                      <Ionicons name="hourglass" size={20} color="#10b981" />
                      <Text style={styles.statLabel}>MOYENNE</Text>
                    </View>
                    <Text style={styles.statValue}>{stats.thisMonth?.averageDurationMinutes ?? 0}</Text>
                    <Text style={styles.statUnit}>MINUTES</Text>
                    <View style={styles.cardCornerTL} />
                    <View style={styles.cardCornerBR} />
                  </LinearGradient>
                </View>

                {/* Visitors */}
                <View style={styles.statCard}>
                  <LinearGradient
                    colors={['#0A0E2715', '#1A1B3D25', '#0A0E2715']}
                    style={styles.statCardGradient}
                  >
                    <View style={styles.statCardHeader}>
                      <Ionicons name="people" size={20} color="#10b981" />
                      <Text style={styles.statLabel}>VISITEURS</Text>
                    </View>
                    <Text style={styles.statValue}>{stats.thisMonth?.visitors ?? 0}</Text>
                    <Text style={styles.statUnit}>INVITÉS</Text>
                    <View style={styles.cardCornerTL} />
                    <View style={styles.cardCornerBR} />
                  </LinearGradient>
                </View>
              </View>

              {/* My Parking Status - Personal & Visitor Spots */}
              {stats.mySpots && stats.mySpots.length > 0 && (
                <View style={styles.sectionCard}>
                  <LinearGradient
                    colors={['#0A0E2715', '#1A1B3D25', '#0A0E2715']}
                    style={styles.sectionGradient}
                  >
                    <View style={styles.sectionHeader}>
                      <View style={styles.sectionTitleRow}>
                        <Ionicons name="car-sport" size={18} color="#10b981" />
                        <Text style={styles.sectionTitle}>MES PLACES ({stats.mySpots.length})</Text>
                      </View>
                    </View>

                    {/* My Personal Spots */}
                    <View style={styles.personalSpotsSection}>
                      {stats.mySpots.map((spot: any) => (
                        <View key={spot.id} style={styles.personalSpotCard}>
                          <LinearGradient
                            colors={spot.isOccupied ? ['#ef444415', '#ef444425', '#ef444415'] : ['#10b98115', '#10b98125', '#10b98115']}
                            style={styles.personalSpotGradient}
                          >
                            <View style={styles.personalSpotHeader}>
                              <View style={styles.spotNumberContainer}>
                                <Text style={styles.personalSpotNumber}>{spot.spotNumber}</Text>
                                <Text style={styles.personalSpotType}>
                                  {spot.type === 'PRIMARY' ? 'Principale' : spot.type === 'SECONDARY' ? 'Secondaire' : 'Partagée'}
                                </Text>
                              </View>
                              <View style={[
                                styles.spotStatusBadge,
                                { backgroundColor: spot.isOccupied ? '#ef444420' : '#10b98120' }
                              ]}>
                                <View style={[
                                  styles.spotStatusDot,
                                  { backgroundColor: spot.isOccupied ? '#ef4444' : '#10b981' }
                                ]} />
                                <Text style={[
                                  styles.spotStatusText,
                                  { color: spot.isOccupied ? '#ef4444' : '#10b981' }
                                ]}>
                                  {spot.isOccupied ? 'OCCUPÉE' : 'LIBRE'}
                                </Text>
                              </View>
                            </View>
                            <View style={styles.personalSpotLocation}>
                              <Ionicons name="location" size={14} color="#10b98170" />
                              <Text style={styles.personalSpotLocationText}>
                                Section {spot.section} · Niveau {spot.level}
                              </Text>
                            </View>
                          </LinearGradient>
                        </View>
                      ))}
                    </View>

                    <View style={styles.cardCornerTL} />
                    <View style={styles.cardCornerTR} />
                    <View style={styles.cardCornerBL} />
                    <View style={styles.cardCornerBR} />
                  </LinearGradient>
                </View>
              )}

              {/* Visitor Spots Availability */}
              <View style={styles.sectionCard}>
                <LinearGradient
                  colors={['#0A0E2715', '#1A1B3D25', '#0A0E2715']}
                  style={styles.sectionGradient}
                >
                  <View style={styles.sectionHeader}>
                    <View style={styles.sectionTitleRow}>
                      <Ionicons name="people" size={18} color="#10b981" />
                      <Text style={styles.sectionTitle}>PLACES VISITEURS</Text>
                    </View>
                  </View>

                  <View style={styles.visitorSpotsSection}>
                    <View style={styles.visitorCircleContainer}>
                      {renderCircularChart(stats.residence?.occupancyRate ?? 0)}
                    </View>

                    <View style={styles.visitorDetailsRow}>
                      <View style={styles.visitorDetailItem}>
                        <Ionicons name="checkmark-circle" size={32} color="#10b981" />
                        <Text style={styles.visitorDetailValue}>{stats.residence?.availableSpots ?? 0}</Text>
                        <Text style={styles.visitorDetailLabel}>Disponibles</Text>
                      </View>
                      <View style={styles.visitorDivider} />
                      <View style={styles.visitorDetailItem}>
                        <Ionicons name="car" size={32} color="#ef4444" />
                        <Text style={styles.visitorDetailValue}>{stats.residence?.occupiedSpots ?? 0}</Text>
                        <Text style={styles.visitorDetailLabel}>Occupées</Text>
                      </View>
                    </View>

                    {stats.residence?.availableSpots && stats.residence.availableSpots > 5 ? (
                      <View style={[styles.suggestionBanner, { backgroundColor: '#10b98110' }]}>
                        <Ionicons name="checkmark-circle" size={16} color="#10b981" />
                        <Text style={styles.suggestionText}>
                          Places visiteurs disponibles - Vous pouvez inviter vos amis
                        </Text>
                      </View>
                    ) : stats.residence?.availableSpots && stats.residence.availableSpots <= 5 && stats.residence.availableSpots > 0 ? (
                      <View style={[styles.suggestionBanner, { backgroundColor: '#f59e0b10' }]}>
                        <Ionicons name="alert-circle" size={16} color="#f59e0b" />
                        <Text style={[styles.suggestionText, { color: '#f59e0b' }]}>
                          Peu de places visiteurs - {stats.residence.availableSpots} disponible{stats.residence.availableSpots > 1 ? 's' : ''}
                        </Text>
                      </View>
                    ) : (
                      <View style={[styles.suggestionBanner, { backgroundColor: '#ef444410' }]}>
                        <Ionicons name="close-circle" size={16} color="#ef4444" />
                        <Text style={[styles.suggestionText, { color: '#ef4444' }]}>
                          Aucune place visiteur disponible actuellement
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.cardCornerTL} />
                  <View style={styles.cardCornerTR} />
                  <View style={styles.cardCornerBL} />
                  <View style={styles.cardCornerBR} />
                </LinearGradient>
              </View>

              {/* Trend Chart - Weekly Sessions */}
              {stats.trends?.sessionsByWeek && stats.trends.sessionsByWeek.length > 0 && (
                <View style={styles.sectionCard}>
                  <LinearGradient
                    colors={['#0A0E2715', '#1A1B3D25', '#0A0E2715']}
                    style={styles.sectionGradient}
                  >
                    <View style={styles.sectionHeader}>
                      <View style={styles.sectionTitleRow}>
                        <Ionicons name="trending-up" size={18} color="#10b981" />
                        <Text style={styles.sectionTitle}>TENDANCE HEBDOMADAIRE</Text>
                      </View>
                    </View>

                    {renderTrendChart()}

                    <View style={styles.trendLegend}>
                      <View style={styles.legendItem}>
                        <View style={styles.legendLine} />
                        <Text style={styles.legendText}>Sessions par semaine</Text>
                      </View>
                    </View>

                    <View style={styles.cardCornerTL} />
                    <View style={styles.cardCornerTR} />
                    <View style={styles.cardCornerBL} />
                    <View style={styles.cardCornerBR} />
                  </LinearGradient>
                </View>
              )}

              {/* All Time Stats */}
              <View style={styles.sectionCard}>
                <LinearGradient
                  colors={['#0A0E2715', '#1A1B3D25', '#0A0E2715']}
                  style={styles.sectionGradient}
                >
                  <View style={styles.sectionHeader}>
                    <View style={styles.sectionTitleRow}>
                      <Ionicons name="infinite" size={18} color="#10b981" />
                      <Text style={styles.sectionTitle}>HISTORIQUE TOTAL</Text>
                    </View>
                  </View>

                  <View style={styles.allTimeStats}>
                    <View style={styles.allTimeItem}>
                      <Text style={styles.allTimeValue}>{stats.allTime?.totalSessions ?? 0}</Text>
                      <Text style={styles.allTimeLabel}>Sessions totales</Text>
                    </View>
                  </View>

                  <View style={styles.cardCornerTL} />
                  <View style={styles.cardCornerBR} />
                </LinearGradient>
              </View>
            </>
          ) : (
            <View style={styles.emptyState}>
              <LinearGradient
                colors={['#0A0E2715', '#1A1B3D25', '#0A0E2715']}
                style={styles.emptyStateGradient}
              >
                <Ionicons name="stats-chart" size={64} color="#10b981" />
                <Text style={styles.emptyTitle}>AUCUNE DONNÉE</Text>
                <Text style={styles.emptyText}>
                  Les statistiques apparaîtront dès que vous aurez des données.
                </Text>
              </LinearGradient>
            </View>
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
  pulsingDot: {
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

  // ========== MAIN STATS GRID ==========
  mainStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  statCard: {
    width: (width - spacing.lg * 2 - spacing.md) / 2,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98130',
  },
  statCardGradient: {
    padding: spacing.lg,
    minHeight: 120,
    position: 'relative',
  },
  statCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#10b98180',
    letterSpacing: 1.5,
  },
  statValue: {
    fontSize: 36,
    fontWeight: '900',
    color: '#10b981',
    fontFamily: 'monospace',
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  statUnit: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF80',
    letterSpacing: 1,
  },

  // ========== SECTION CARD ==========
  sectionCard: {
    marginBottom: spacing.xl,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98130',
  },
  sectionGradient: {
    padding: spacing.lg,
    position: 'relative',
  },
  sectionHeader: {
    marginBottom: spacing.lg,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#10b981',
    letterSpacing: 1.5,
  },

  // ========== CIRCULAR CHART ==========
  chartSection: {
    alignItems: 'center',
  },
  circularChartContainer: {
    marginBottom: spacing.xl,
  },
  occupancyDetails: {
    width: '100%',
    gap: spacing.md,
  },
  occupancyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#10b98120',
  },
  occupancyItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  occupancyDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  occupancyLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: '#10b98180',
    letterSpacing: 1,
  },
  occupancyValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    fontFamily: 'monospace',
  },
  occupancyDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#10b98120',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
  },
  totalLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10b98170',
    letterSpacing: 1,
  },
  totalValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  suggestionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: '#10b98110',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10b98120',
  },
  suggestionText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  // ========== PERSONAL SPOTS ==========
  personalSpotsSection: {
    gap: spacing.md,
  },
  personalSpotCard: {
    marginBottom: spacing.md,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#10b98120',
  },
  personalSpotGradient: {
    padding: spacing.lg,
    borderRadius: 12,
  },
  personalSpotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  spotNumberContainer: {
    gap: spacing.xs,
  },
  personalSpotNumber: {
    fontSize: 20,
    fontWeight: '900',
    color: '#10b981',
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  personalSpotType: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10b98170',
    letterSpacing: 0.5,
  },
  spotStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
  },
  spotStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  spotStatusText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  personalSpotLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  personalSpotLocationText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#FFFFFF80',
    letterSpacing: 0.5,
  },

  // ========== VISITOR SPOTS ==========
  visitorSpotsSection: {
    alignItems: 'center',
  },
  visitorCircleContainer: {
    marginBottom: spacing.xl,
  },
  visitorDetailsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#10b98120',
  },
  visitorDetailItem: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  visitorDetailValue: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  visitorDetailLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10b98170',
    letterSpacing: 1,
  },
  visitorDivider: {
    width: 1,
    height: 60,
    backgroundColor: '#10b98120',
  },

  // ========== TREND CHART ==========
  trendChartContainer: {
    marginBottom: spacing.lg,
  },
  trendLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  legendLine: {
    width: 24,
    height: 3,
    backgroundColor: '#10b981',
    borderRadius: 2,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10b98180',
    letterSpacing: 0.5,
  },

  // ========== MY SPOTS GRID ==========
  spotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  miniSpotCard: {
    backgroundColor: '#0A0E2730',
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#10b98120',
    minWidth: (width - spacing.lg * 2 - spacing.md * 2) / 3,
  },
  miniSpotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  miniSpotNumber: {
    fontSize: 16,
    fontWeight: '900',
    color: '#10b981',
    fontFamily: 'monospace',
  },
  miniSpotDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  miniSpotType: {
    fontSize: 9,
    fontWeight: '600',
    color: '#10b98170',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  miniSpotLocation: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF80',
  },

  // ========== ALL TIME STATS ==========
  allTimeStats: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  allTimeItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  allTimeValue: {
    fontSize: 48,
    fontWeight: '900',
    color: '#10b981',
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  allTimeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF80',
    letterSpacing: 1,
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
  emptyTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#10b981',
    letterSpacing: 1.5,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#FFFFFF80',
    textAlign: 'center',
    lineHeight: 20,
  },

  // ========== CARD CORNERS ==========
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
});
