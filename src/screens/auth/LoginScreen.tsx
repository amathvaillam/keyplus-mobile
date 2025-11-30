import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth, useBiometric, useTranslation } from '@/hooks';
import { colors } from '@/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BiometricAuthService } from '@/services/biometricAuth.service';
import { storageService } from '@/services/storage.service';
import { authRepository } from '@/repositories/AuthRepository';
import { useQueryClient } from '@tanstack/react-query';

const { width } = Dimensions.get('window');

// Composant pour les lignes de parking animées
const ParkingLine = ({ delay = 0 }: { delay?: number }) => {
  const translateY = useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(translateY, {
          toValue: 600,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.parkingLine,
        {
          transform: [{ translateY }],
        },
      ]}
    />
  );
};

// Composant pour les icônes de voiture flottantes
const FloatingCar = ({ delay = 0, direction = 'left' }: { delay?: number; direction?: 'left' | 'right' }) => {
  const translateX = useRef(new Animated.Value(direction === 'left' ? -50 : width + 50)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0.1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: direction === 'left' ? width + 50 : -50,
            duration: 8000,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.floatingCar,
        {
          transform: [{ translateX }],
          opacity,
        },
      ]}
    >
      <Ionicons name="car" size={24} color={colors.primary[300]} />
    </Animated.View>
  );
};

const SAVED_EMAIL_KEY = '@saved_email';

export const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isBiometricLoading, setIsBiometricLoading] = useState(false);

  const { login, isLoggingIn } = useAuth();
  const { isAvailable, isEnabled, authenticate } = useBiometric();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Charger l'email sauvegardé
    loadSavedEmail();
  }, []);

  const loadSavedEmail = async () => {
    try {
      const savedEmail = await AsyncStorage.getItem(SAVED_EMAIL_KEY);
      if (savedEmail) {
        setEmail(savedEmail);
      }
    } catch (error) {
      console.error('Error loading saved email:', error);
    }
  };

  const handleBiometricLogin = async () => {
    if (!isAvailable || !isEnabled) {
      Alert.alert(t('common.error'), t('auth.biometricError'));
      return;
    }

    setIsBiometricLoading(true);

    try {
      const result = await authenticate(t('auth.biometricPrompt'));

      if (result.success) {
        // Récupérer le token sauvegardé
        const savedToken = await BiometricAuthService.getToken();

        if (!savedToken) {
          Alert.alert(
            'Error',
            'No account configured for biometric authentication. Please sign in first with your password.'
          );
          return;
        }

        // Restaurer la session avec le token
        await storageService.saveAccessToken(savedToken);

        // Recharger le profil utilisateur
        const userProfile = await authRepository.getProfile();
        await storageService.saveUser(userProfile);

        // Mettre à jour le cache React Query
        queryClient.setQueryData(['user', 'profile'], userProfile);
        queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });

        // L'utilisateur sera automatiquement redirigé car useAuth va détecter qu'il est connecté
      } else if (result.error && result.error !== 'Authentication cancelled') {
        Alert.alert('Error', result.error);
      }
    } catch (error: any) {
      console.error('Biometric login error:', error);
      const errorMessage = typeof error?.message === 'string'
        ? error.message
        : 'Your session has expired. Please sign in again with your password.';
      Alert.alert('Error', errorMessage);
      // Nettoyer le token expiré
      await BiometricAuthService.clearToken();
    } finally {
      setIsBiometricLoading(false);
    }
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError(t('auth.emailRequired'));
      return false;
    }
    if (!emailRegex.test(email)) {
      setEmailError(t('auth.invalidEmail'));
      return false;
    }
    setEmailError('');
    return true;
  };

  const validatePassword = (password: string): boolean => {
    if (!password) {
      setPasswordError(t('auth.passwordRequired'));
      return false;
    }
    setPasswordError('');
    return true;
  };

  const handleLogin = async () => {
    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);

    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    try {
      login(
        { email, password },
        {
          onSuccess: async (data) => {
            // Sauvegarder l'email et le token pour l'authentification biométrique
            if (isEnabled) {
              await AsyncStorage.setItem(SAVED_EMAIL_KEY, email);
              await BiometricAuthService.saveToken(data.accessToken);
            }
          },
          onError: (error: any) => {
            const errorMessage = typeof error?.message === 'string'
              ? error.message
              : error?.error || t('auth.incorrectCredentials');
            Alert.alert(t('auth.loginError'), errorMessage);
          },
        }
      );
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={[colors.primary[900], colors.primary[700], colors.primary[600]]}
        style={StyleSheet.absoluteFill}
      >
        {/* Parking Lines Animation */}
        <ParkingLine delay={0} />
        <ParkingLine delay={1000} />
        <ParkingLine delay={2000} />

        {/* Floating Cars */}
        <FloatingCar delay={0} direction="left" />
        <FloatingCar delay={4000} direction="right" />

        {/* Decorative Circles */}
        <View style={[styles.decorativeCircle, styles.circle1]} />
        <View style={[styles.decorativeCircle, styles.circle2]} />
      </LinearGradient>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo Section with Animation */}
          <Animated.View
            style={[
              styles.logoSection,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
              },
            ]}
          >
            {/* Logo with Parking Icon */}
            <View style={styles.logoContainer}>
              <LinearGradient
                colors={[colors.primary[500], colors.primary[600]]}
                style={styles.logoCircle}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.parkingIconContainer}>
                  <Ionicons name="car-sport" size={32} color="#ffffff" />
                  <View style={styles.parkingDots}>
                    <View style={styles.parkingDot} />
                    <View style={styles.parkingDot} />
                    <View style={styles.parkingDot} />
                  </View>
                </View>
              </LinearGradient>

              {/* Animated Ring */}
              <View style={styles.logoRing} />
            </View>

            <Text style={styles.appTitle}>KeyPlus Parking</Text>
            <Text style={styles.appSubtitle}>{t('auth.appSubtitle')}</Text>

            {/* Security Badge */}
            <View style={styles.securityBadge}>
              <Ionicons name="shield-checkmark" size={14} color={colors.secondary[500]} />
              <Text style={styles.securityText}>{t('auth.secureConnection')}</Text>
            </View>
          </Animated.View>

          {/* Login Card with Glassmorphism */}
          <Animated.View
            style={[
              styles.loginCardWrapper,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.glassEffect}>
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.85)']}
                style={styles.loginCard}
              >
                {/* Email Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>{t('auth.emailAddress')}</Text>
                  <View style={[styles.inputWrapper, emailError && styles.inputError]}>
                    <View style={styles.inputIconContainer}>
                      <Ionicons name="mail" size={20} color={colors.primary[500]} />
                    </View>
                    <TextInput
                      style={styles.input}
                      placeholder={t('auth.emailPlaceholder')}
                      placeholderTextColor={colors.gray[400]}
                      value={email}
                      onChangeText={(text) => {
                        setEmail(text);
                        if (emailError) validateEmail(text);
                      }}
                      onBlur={() => validateEmail(email)}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      editable={!isLoggingIn}
                    />
                    {email && !emailError && (
                      <Ionicons name="checkmark-circle" size={20} color={colors.secondary[500]} style={styles.validIcon} />
                    )}
                  </View>
                  {emailError ? (
                    <View style={styles.errorContainer}>
                      <Ionicons name="alert-circle" size={14} color={colors.error} />
                      <Text style={styles.errorText}>{emailError}</Text>
                    </View>
                  ) : null}
                </View>

                {/* Password Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>{t('auth.password')}</Text>
                  <View style={[styles.inputWrapper, passwordError && styles.inputError]}>
                    <View style={styles.inputIconContainer}>
                      <Ionicons name="lock-closed" size={20} color={colors.primary[500]} />
                    </View>
                    <TextInput
                      style={styles.input}
                      placeholder={t('auth.passwordPlaceholder')}
                      placeholderTextColor={colors.gray[400]}
                      value={password}
                      onChangeText={(text) => {
                        setPassword(text);
                        if (passwordError) validatePassword(text);
                      }}
                      onBlur={() => validatePassword(password)}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoComplete="password"
                      editable={!isLoggingIn}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeIcon}
                      disabled={isLoggingIn}
                    >
                      <Ionicons
                        name={showPassword ? 'eye-off' : 'eye'}
                        size={20}
                        color={colors.gray[400]}
                      />
                    </TouchableOpacity>
                  </View>
                  {passwordError ? (
                    <View style={styles.errorContainer}>
                      <Ionicons name="alert-circle" size={14} color={colors.error} />
                      <Text style={styles.errorText}>{passwordError}</Text>
                    </View>
                  ) : null}
                </View>

                {/* Remember Me & Forgot Password */}
                <View style={styles.optionsRow}>
                  <TouchableOpacity style={styles.rememberMe}>
                    <View style={styles.checkbox}>
                      <LinearGradient
                        colors={[colors.primary[500], colors.primary[600]]}
                        style={styles.checkboxGradient}
                      >
                        <Ionicons name="checkmark" size={12} color="#ffffff" />
                      </LinearGradient>
                    </View>
                    <Text style={styles.rememberText}>{t('auth.rememberMe')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity>
                    <Text style={styles.forgotText}>{t('auth.forgotPassword')}</Text>
                  </TouchableOpacity>
                </View>

                {/* Login Button */}
                <TouchableOpacity
                  style={[styles.loginButton, isLoggingIn && styles.loginButtonDisabled]}
                  onPress={handleLogin}
                  disabled={isLoggingIn}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={[colors.primary[500], colors.primary[600]]}
                    style={styles.loginButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    {isLoggingIn ? (
                      <ActivityIndicator color="#ffffff" />
                    ) : (
                      <>
                        <Text style={styles.loginButtonText}>{t('auth.signIn')}</Text>
                        <Ionicons name="arrow-forward" size={20} color="#ffffff" />
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                {/* Biometric Login Button */}
                {isAvailable && isEnabled && !isLoggingIn && (
                  <View style={styles.biometricSection}>
                    <View style={styles.dividerContainer}>
                      <View style={styles.dividerLine} />
                      <Text style={styles.dividerText}>OU</Text>
                      <View style={styles.dividerLine} />
                    </View>
                    <TouchableOpacity
                      style={[styles.biometricButton, isBiometricLoading && styles.biometricButtonDisabled]}
                      onPress={handleBiometricLogin}
                      activeOpacity={0.7}
                      disabled={isBiometricLoading}
                    >
                      {isBiometricLoading ? (
                        <ActivityIndicator color={colors.primary[500]} />
                      ) : (
                        <>
                          <Ionicons name="finger-print" size={28} color={colors.primary[500]} />
                          <Text style={styles.biometricButtonText}>
                            Sign in avec la biométrie
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                )}

                {/* Features Section */}
                <View style={styles.featuresSection}>
                  <View style={styles.featureItem}>
                    <View style={[styles.featureIcon, { backgroundColor: colors.primary[50] }]}>
                      <Ionicons name="locate" size={18} color={colors.primary[600]} />
                    </View>
                    <Text style={styles.featureText}>{t('auth.find')}</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <View style={[styles.featureIcon, { backgroundColor: colors.secondary[50] }]}>
                      <Ionicons name="car-sport" size={18} color={colors.secondary[600]} />
                    </View>
                    <Text style={styles.featureText}>{t('auth.manage')}</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <View style={[styles.featureIcon, { backgroundColor: colors.primary[50] }]}>
                      <Ionicons name="qr-code" size={18} color={colors.primary[600]} />
                    </View>
                    <Text style={styles.featureText}>{t('auth.access')}</Text>
                  </View>
                </View>
              </LinearGradient>
            </View>
          </Animated.View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {t('auth.noAccount')}?{' '}
              <Text style={styles.footerLink}>{t('auth.createAccount')}</Text>
            </Text>
          </View>

          {/* Security Footer */}
          <View style={styles.securityFooter}>
            <View style={styles.securityItem}>
              <Ionicons name="shield-checkmark" size={14} color="rgba(255,255,255,0.7)" />
              <Text style={styles.securityFooterText}>SSL</Text>
            </View>
            <View style={styles.securityDivider} />
            <View style={styles.securityItem}>
              <Ionicons name="lock-closed" size={14} color="rgba(255,255,255,0.7)" />
              <Text style={styles.securityFooterText}>{t('auth.encrypted')}</Text>
            </View>
            <View style={styles.securityDivider} />
            <View style={styles.securityItem}>
              <Ionicons name="checkmark-done" size={14} color="rgba(255,255,255,0.7)" />
              <Text style={styles.securityFooterText}>{t('auth.gdpr')}</Text>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 60,
  },

  // Parking Lines
  parkingLine: {
    position: 'absolute',
    width: width,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    left: 0,
  },

  // Floating Cars
  floatingCar: {
    position: 'absolute',
    top: 100,
  },

  // Decorative Circles
  decorativeCircle: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  circle1: {
    top: -100,
    right: -50,
  },
  circle2: {
    bottom: -100,
    left: -50,
  },

  // Logo Section
  logoSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary[900],
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  parkingIconContainer: {
    alignItems: 'center',
  },
  parkingDots: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
  },
  parkingDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  logoRing: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    top: -5,
    left: -5,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  appSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  securityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  securityText: {
    fontSize: 12,
    color: colors.secondary[400],
    fontWeight: '600',
  },

  // Login Card
  loginCardWrapper: {
    marginBottom: 24,
  },
  glassEffect: {
    borderRadius: 32,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 30,
    elevation: 20,
  },
  loginCard: {
    padding: 28,
    borderRadius: 32,
  },
  welcomeSection: {
    marginBottom: 28,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.gray[900],
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 15,
    color: colors.gray[600],
    lineHeight: 22,
  },

  // Input Group
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray[700],
    marginBottom: 10,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderWidth: 2,
    borderColor: colors.gray[200],
    borderRadius: 16,
    backgroundColor: colors.gray[50],
  },
  inputError: {
    borderColor: colors.error,
    backgroundColor: '#fef2f2',
  },
  inputIconContainer: {
    width: 44,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 4,
    fontSize: 16,
    color: colors.gray[900],
    fontWeight: '500',
  },
  validIcon: {
    marginRight: 14,
  },
  eyeIcon: {
    width: 44,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    marginLeft: 4,
  },
  errorText: {
    fontSize: 13,
    color: colors.error,
    fontWeight: '500',
  },

  // Options Row
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  rememberMe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    overflow: 'hidden',
  },
  checkboxGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rememberText: {
    fontSize: 14,
    color: colors.gray[700],
    fontWeight: '500',
  },
  forgotText: {
    fontSize: 14,
    color: colors.primary[600],
    fontWeight: '600',
  },

  // Login Button
  loginButton: {
    height: 56,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 28,
    shadowColor: colors.primary[600],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  loginButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },

  // Biometric Section
  biometricSection: {
    marginTop: 16,
    marginBottom: 16,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  dividerText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '600',
    marginHorizontal: 12,
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 10,
  },
  biometricButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary[500],
  },
  biometricButtonDisabled: {
    opacity: 0.6,
  },

  // Features Section
  featuresSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },
  featureItem: {
    alignItems: 'center',
    gap: 8,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: 12,
    color: colors.gray[700],
    fontWeight: '600',
  },

  // Footer
  footer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 16,
  },
  footerText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  footerLink: {
    color: '#ffffff',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },

  // Security Footer
  securityFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
  },
  securityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  securityDivider: {
    width: 1,
    height: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  securityFooterText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
  },
});
