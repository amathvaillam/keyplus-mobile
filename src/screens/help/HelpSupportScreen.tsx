import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing } from '@/theme';
import { useTranslation, useRequests } from '@/hooks';
import { showAlert } from '@/utils/alert';

export const HelpSupportScreen = () => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { requests } = useRequests();

  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const faqItems = [
    { id: 1, questionKey: 'help.faqQ1', answerKey: 'help.faqA1' },
    { id: 2, questionKey: 'help.faqQ2', answerKey: 'help.faqA2' },
    { id: 3, questionKey: 'help.faqQ3', answerKey: 'help.faqA3' },
    { id: 4, questionKey: 'help.faqQ4', answerKey: 'help.faqA4' },
    { id: 5, questionKey: 'help.faqQ5', answerKey: 'help.faqA5' },
  ];

  const recentRequests = requests.slice(0, 2);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return { text: '#2563EB', bg: '#DBEAFE' };
      case 'in_progress':
        return { text: '#E8792B', bg: '#FEF3C7' };
      case 'resolved':
        return { text: '#16A34A', bg: '#DCFCE7' };
      default:
        return { text: colors.neutral[500], bg: colors.neutral[100] };
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'submitted':
        return t('requests.submitted');
      case 'in_progress':
        return t('requests.inProgress');
      case 'resolved':
        return t('requests.resolved');
      default:
        return status;
    }
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return t('requests.minsAgo', { count: mins });
    const hours = Math.floor(mins / 60);
    if (hours < 24) return t('requests.hoursAgo', { count: hours });
    const days = Math.floor(hours / 24);
    return t('requests.daysAgo', { count: days });
  };

  const handleCallUs = () => {
    showAlert(t('help.callUs'), '+1 (555) 123-4567');
  };

  const handleEmailUs = () => {
    showAlert(t('help.emailUs'), 'support@residenceplus.com');
  };

  const handleLiveChat = () => {
    showAlert(t('common.info'), t('help.liveChatComingSoon'));
  };

  const toggleFaq = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <LinearGradient
          colors={['#1B3A5C', '#234B73', '#2C5C8A']}
          style={styles.gradientHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{t('help.title')}</Text>
            <View style={styles.headerPlaceholder} />
          </View>
        </LinearGradient>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Ionicons name="search-outline" size={20} color={colors.neutral[400]} />
            <TextInput
              style={styles.searchInput}
              placeholder={t('help.searchPlaceholder')}
              placeholderTextColor={colors.neutral[400]}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Get in Touch Section */}
          <Text style={styles.sectionTitle}>{t('help.getInTouch')}</Text>
          <View style={styles.contactRow}>
            <TouchableOpacity style={styles.contactButton} onPress={handleCallUs}>
              <View style={styles.contactIconContainer}>
                <Ionicons name="call-outline" size={24} color="#1B3A5C" />
              </View>
              <Text style={styles.contactLabel}>{t('help.callUs')}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.contactButton} onPress={handleEmailUs}>
              <View style={styles.contactIconContainer}>
                <Ionicons name="mail-outline" size={24} color="#1B3A5C" />
              </View>
              <Text style={styles.contactLabel}>{t('help.emailUs')}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.contactButton} onPress={handleLiveChat}>
              <View style={styles.contactIconContainer}>
                <Ionicons name="chatbubble-outline" size={24} color="#1B3A5C" />
              </View>
              <Text style={styles.contactLabel}>{t('help.liveChat')}</Text>
            </TouchableOpacity>
          </View>

          {/* FAQ Section */}
          <Text style={styles.sectionTitle}>{t('help.faq')}</Text>
          <View style={styles.faqCard}>
            {faqItems.map((item, index) => (
              <View key={item.id}>
                <TouchableOpacity
                  style={[
                    styles.faqItem,
                    index === faqItems.length - 1 && !expandedId && styles.faqItemLast,
                  ]}
                  onPress={() => toggleFaq(item.id)}
                >
                  <Text style={styles.faqQuestion}>{t(item.questionKey)}</Text>
                  <Ionicons
                    name={expandedId === item.id ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={colors.neutral[400]}
                  />
                </TouchableOpacity>
                {expandedId === item.id && (
                  <View style={styles.faqAnswer}>
                    <Text style={styles.faqAnswerText}>{t(item.answerKey)}</Text>
                  </View>
                )}
                {index < faqItems.length - 1 && <View style={styles.faqDivider} />}
              </View>
            ))}
          </View>

          {/* Submit a Request Button */}
          <TouchableOpacity
            style={styles.submitRequestButton}
            onPress={() => navigation.navigate('Requests' as never)}
          >
            <Ionicons name="document-text-outline" size={20} color="#FFFFFF" />
            <Text style={styles.submitRequestButtonText}>
              {t('help.submitRequest')}
            </Text>
          </TouchableOpacity>

          {/* Recent Help Requests Section */}
          {recentRequests.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>{t('help.recentHelpRequests')}</Text>
              {recentRequests.map((req) => {
                const statusCfg = getStatusColor(req.status);
                return (
                  <View key={req.id} style={styles.recentRequestCard}>
                    <View style={styles.recentRequestHeader}>
                      <Text style={styles.recentRequestTicket}>
                        {req.ticketNumber}
                      </Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: statusCfg.bg },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            { color: statusCfg.text },
                          ]}
                        >
                          {getStatusLabel(req.status).toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.recentRequestTitle}>{req.title}</Text>
                    <Text style={styles.recentRequestTime}>
                      {timeAgo(req.createdAt)}
                    </Text>
                  </View>
                );
              })}
            </>
          )}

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
    backgroundColor: colors.gray[50],
  },

  // Header
  gradientHeader: {
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  headerPlaceholder: {
    width: 40,
  },

  // Content
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },

  // Search Bar
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    marginBottom: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.regular,
    color: colors.text.primary,
  },

  // Section Title
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },

  // Contact Row
  contactRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  contactButton: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  contactIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  contactLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    textAlign: 'center',
  },

  // FAQ Card
  faqCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  faqItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
  },
  faqItemLast: {
    borderBottomWidth: 0,
  },
  faqQuestion: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginRight: spacing.sm,
  },
  faqAnswer: {
    backgroundColor: colors.gray[50],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginHorizontal: spacing.sm,
    marginBottom: spacing.sm,
    borderRadius: 12,
  },
  faqAnswerText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.regular,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  faqDivider: {
    height: 1,
    backgroundColor: colors.neutral[100],
    marginHorizontal: spacing.md,
  },

  // Submit Request Button
  submitRequestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1B3A5C',
    borderRadius: 16,
    paddingVertical: 16,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  submitRequestButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },

  // Recent Requests
  recentRequestCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  recentRequestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  recentRequestTicket: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary[500],
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 0.5,
  },
  recentRequestTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  recentRequestTime: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[400],
  },
});
