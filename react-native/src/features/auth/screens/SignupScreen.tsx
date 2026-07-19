import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '@/shared/navigation/types';
import { FormField } from '@/shared/components/FormField';
import { Button } from '@/shared/components/Button';
import { GradientBackground } from '@/shared/components/GradientBackground';
import { InfoModal } from '@/shared/components/InfoModal';
import { getApiErrorMessage } from '@/shared/api/errors';
import { useSignup } from '@/features/auth/hooks/useSignup';
import { useResponsive } from '@/shared/hooks/useResponsive';
import {
  colors,
  layout,
  radius,
  shadow,
  spacing,
  typography,
} from '@/shared/theme/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Signup'>;

const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  username?: string;
  email?: string;
  password?: string;
}

export function SignupScreen({ navigation }: Props) {
  const { isTablet } = useResponsive();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [showConfirmation, setShowConfirmation] = useState(false);

  const signup = useSignup();

  // Holds the confirmation modal on screen briefly, then hands off to the login screen —
  // replace (not navigate) so Signup isn't left in the back stack behind it.
  useEffect(() => {
    if (!showConfirmation) return;
    const timer = setTimeout(() => {
      setShowConfirmation(false);
      navigation.replace('Login');
    }, 1800);
    return () => clearTimeout(timer);
  }, [showConfirmation, navigation]);

  function handleSubmit() {
    const errors: FieldErrors = {};
    const trimmedUsername = username.trim();

    if (trimmedUsername.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    } else if (!USERNAME_REGEX.test(trimmedUsername)) {
      errors.username = 'Only letters, numbers, and underscores allowed';
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email is required';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address';
    }
    if (password.length < 8)
      errors.password = 'Password must be at least 8 characters';

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    signup.mutate(
      {
        username: trimmedUsername,
        email: trimmedEmail.toLowerCase(),
        password,
      },
      { onSuccess: () => setShowConfirmation(true) },
    );
  }

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps='handled'
        >
          <View style={[styles.formGroup, isTablet && styles.formGroupTablet]}>
            <Text style={[styles.brand, isTablet && styles.brandTablet]}>
              ✦ MiniSo
            </Text>
            <Text style={[styles.tagline, isTablet && styles.taglineTablet]}>
              Join and start posting
            </Text>

            {/* Solid card, not glass — matches PostCard's treatment for dense/foreground content. */}
            <View
              style={[
                styles.card,
                isTablet && styles.cardTablet,
                shadow.floating,
              ]}
            >
              <Text style={styles.cardTitle}>Create account</Text>

              <FormField
                label='Username'
                value={username}
                onChangeText={setUsername}
                error={fieldErrors.username}
              />
              <FormField
                label='Email'
                value={email}
                onChangeText={setEmail}
                error={fieldErrors.email}
                keyboardType='email-address'
                textContentType='emailAddress'
              />
              <FormField
                label='Password'
                value={password}
                onChangeText={setPassword}
                error={fieldErrors.password}
                secureTextEntry
                textContentType='newPassword'
              />

              {signup.isError ? (
                <Text style={styles.apiError}>
                  {getApiErrorMessage(signup.error)}
                </Text>
              ) : null}

              <Button
                label='Sign up'
                onPress={handleSubmit}
                loading={signup.isPending}
              />

              <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account?</Text>
                <Button
                  label='Log in'
                  onPress={() => navigation.navigate('Login')}
                  variant='link'
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <InfoModal
        visible={showConfirmation}
        title="Account created!"
        message="Redirecting you to log in…"
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  formGroup: { width: '100%', alignSelf: 'center' },
  formGroupTablet: { maxWidth: layout.formMaxWidth },
  brand: { ...typography.display, color: colors.accent, textAlign: 'center' },
  brandTablet: { fontSize: 36 },
  tagline: {
    ...typography.subtitle,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.xxl,
  },
  taglineTablet: { fontSize: 16, marginBottom: spacing.xxxl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    padding: spacing.xl,
  },
  cardTablet: { padding: spacing.xxl },
  cardTitle: {
    ...typography.title,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  apiError: {
    color: colors.danger,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  footer: { marginTop: spacing.xl, alignItems: 'center', gap: spacing.sm },
  footerText: { color: colors.textSecondary },
});
