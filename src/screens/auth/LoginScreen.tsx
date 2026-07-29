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
  Animated,
  Image,
  useWindowDimensions,
} from 'react-native';
import { USE_NATIVE_DRIVER } from '@/utils/animation';
import { showAlert } from '@/utils/alert';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, useBiometric, useTranslation } from '@/hooks';
import { colors } from '@/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BiometricAuthService } from '@/services/biometricAuth.service';
import { storageService } from '@/services/storage.service';
import { authRepository } from '@/repositories/AuthRepository';
import { useQueryClient } from '@tanstack/react-query';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const logoSource = require('../../assets/residence-plus-logo-icon.jpeg');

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
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();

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
      showAlert(t('common.error'), t('auth.biometricError'));
      return;
    }

    setIsBiometricLoading(true);

    try {
      const result = await authenticate(t('auth.biometricPrompt'));

      if (result.success) {
        const savedToken = await BiometricAuthService.getToken();

        if (!savedToken) {
          showAlert(
            t('common.error'),
            t('auth.noAccountConfigured')
          );
          return;
        }

        await storageService.saveAccessToken(savedToken);
        const userProfile = await authRepository.getProfile();
        await storageService.saveUser(userProfile);

        queryClient.setQueryData(['user', 'profile'], userProfile);
        queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
      } else if (result.error && result.error !== 'Authentication cancelled') {
        showAlert(t('common.error'), result.error);
      }
    } catch (error: any) {
      console.error('Biometric login error:', error);
      const errorMessage = typeof error?.message === 'string'
        ? error.message
        : 'Your session has expired. Please sign in again with your password.';
      showAlert(t('common.error'), errorMessage);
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
            if (isEnabled) {
              await AsyncStorage.setItem(SAVED_EMAIL_KEY, email);
              await BiometricAuthService.saveToken(data.accessToken);
            }
          },
          onError: (error: any) => {
            const errorMessage = typeof error?.message === 'string'
              ? error.message
              : error?.error || t('auth.incorrectCredentials');
            showAlert(t('auth.loginError'), errorMessage);
          },
        }
      );
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const { width: screenWidth } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && screenWidth >= 768;

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isDesktop && styles.scrollContentDesktop,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={isDesktop ? styles.desktopContent : styles.mobileContent}>
            {/* Logo Section */}
            <Animated.View
              style={[
                styles.logoSection,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <Image
                source={logoSource}
                style={styles.logoImage}
                resizeMode="contain"
              />
              <Text style={styles.appTitle}>
                <Text style={styles.appTitleDark}>Residence </Text>
                <Text style={styles.appTitleBlue}>Plus</Text>
              </Text>
              <Text style={styles.appSubtitle}>SMART LIVING</Text>
            </Animated.View>

            {/* Form Card */}
            <Animated.View
              style={[
                styles.formCard,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              {/* Email Input */}
              <View style={styles.inputGroup}>
                <View style={[styles.inputWrapper, emailError && styles.inputError]}>
                  <View style={styles.inputIconContainer}>
                    <Ionicons name="mail-outline" size={18} color="#8E9AAF" />
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Email or Phone"
                    placeholderTextColor="#A0AEC0"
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
                </View>
                {emailError ? (
                  <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle" size={14} color={colors.error[500]} />
                    <Text style={styles.errorText}>{emailError}</Text>
                  </View>
                ) : null}
              </View>

              {/* Password Input */}
              <View style={styles.inputGroup}>
                <View style={[styles.inputWrapper, passwordError && styles.inputError]}>
                  <View style={styles.inputIconContainer}>
                    <Ionicons name="lock-closed-outline" size={18} color="#8E9AAF" />
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder={t('auth.passwordPlaceholder')}
                    placeholderTextColor="#A0AEC0"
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
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color="#A0AEC0"
                    />
                  </TouchableOpacity>
                </View>
                <View style={styles.passwordRow}>
                  {passwordError ? (
                    <View style={styles.errorContainer}>
                      <Ionicons name="alert-circle" size={14} color={colors.error[500]} />
                      <Text style={styles.errorText}>{passwordError}</Text>
                    </View>
                  ) : <View />}
                  <TouchableOpacity>
                    <Text style={styles.forgotText}>Forgot Password?</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Login Button */}
              <TouchableOpacity
                style={[styles.loginButton, isLoggingIn && styles.loginButtonDisabled]}
                onPress={handleLogin}
                disabled={isLoggingIn}
                activeOpacity={0.8}
              >
                {isLoggingIn ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.loginButtonText}>Log In</Text>
                )}
              </TouchableOpacity>

              {/* Biometric Login */}
              {isAvailable && isEnabled && !isLoggingIn && (
                <View style={styles.biometricSection}>
                  <View style={styles.dividerContainer}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>OR</Text>
                    <View style={styles.dividerLine} />
                  </View>
                  <TouchableOpacity
                    style={[styles.biometricButton, isBiometricLoading && styles.biometricButtonDisabled]}
                    onPress={handleBiometricLogin}
                    activeOpacity={0.7}
                    disabled={isBiometricLoading}
                  >
                    {isBiometricLoading ? (
                      <ActivityIndicator color="#2D6DAF" />
                    ) : (
                      <>
                        <Ionicons name="finger-print" size={22} color="#2D6DAF" />
                        <Text style={styles.biometricButtonText}>
                          {t('auth.biometricLogin') || 'Sign in with biometrics'}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

// Colors matching the mockup
const BLUE = '#2D6DAF';
const DARK_TEXT = '#2C3E50';
const LIGHT_BLUE = '#3AADDB';
const GRAY_SUBTITLE = '#7B8CA3';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  scrollContentDesktop: {
    paddingVertical: 40,
  },
  desktopContent: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  mobileContent: {
    width: '100%',
  },

  // Logo
  logoSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  logoImage: {
    width: 90,
    height: 90,
    marginBottom: 8,
  },
  appTitle: {
    fontSize: 24,
    marginBottom: 0,
    textAlign: 'center',
  },
  appTitleDark: {
    fontWeight: '400',
    color: DARK_TEXT,
  },
  appTitleBlue: {
    fontWeight: '700',
    color: LIGHT_BLUE,
  },
  appSubtitle: {
    fontSize: 11,
    color: GRAY_SUBTITLE,
    fontWeight: '600',
    letterSpacing: 3,
    textAlign: 'center',
    marginTop: 2,
  },

  // Form Card
  formCard: {
    backgroundColor: '#EDF1F7',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 28,
  },

  // Input
  inputGroup: {
    marginBottom: 14,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderWidth: 1,
    borderColor: '#D1D9E6',
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
  },
  inputError: {
    borderColor: colors.error[500],
    backgroundColor: '#FEF2F2',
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
    paddingRight: 14,
    fontSize: 14,
    color: DARK_TEXT,
  },
  eyeIcon: {
    width: 40,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  passwordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
    marginLeft: 14,
  },
  errorText: {
    fontSize: 12,
    color: colors.error[500],
    fontWeight: '500',
  },

  // Forgot Password
  forgotText: {
    fontSize: 13,
    color: BLUE,
    fontWeight: '600',
  },

  // Login Button
  loginButton: {
    height: 50,
    borderRadius: 25,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.3,
  },

  // Biometric Section
  biometricSection: {
    marginTop: 20,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  dividerText: {
    fontSize: 12,
    color: '#A0AEC0',
    fontWeight: '600',
    marginHorizontal: 10,
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7FAFC',
    borderWidth: 1,
    borderColor: '#D1D9E6',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 20,
    gap: 8,
  },
  biometricButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: BLUE,
  },
  biometricButtonDisabled: {
    opacity: 0.6,
  },
});
