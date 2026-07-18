import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../shared/navigation/types';
import { FormField } from '../../../shared/components/FormField';
import { Button } from '../../../shared/components/Button';
import { GradientBackground } from '../../../shared/components/GradientBackground';
import { getApiErrorMessage } from '../../../shared/api/errors';
import { useLogin } from '../hooks/useLogin';
import { useResponsive } from '../../../shared/hooks/useResponsive';
import {
  colors,
  layout,
  radius,
  shadow,
  spacing,
  typography,
} from '../../../shared/theme/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { isTablet } = useResponsive();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const login = useLogin();

  function handleSubmit() {
    const errors: typeof fieldErrors = {};
    if (!email.trim()) errors.email = 'Email is required';
    if (!password) errors.password = 'Password is required';
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    login.mutate({ email: email.trim().toLowerCase(), password });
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
              See what people are posting
            </Text>

            {/* Solid card, not glass — matches PostCard's treatment for dense/foreground content. */}
            <View
              style={[
                styles.card,
                isTablet && styles.cardTablet,
                shadow.floating,
              ]}
            >
              <Text style={styles.cardTitle}>Welcome back</Text>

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
                textContentType='password'
              />

              {login.isError ? (
                <Text style={styles.apiError}>
                  {getApiErrorMessage(login.error)}
                </Text>
              ) : null}

              <Button
                label='Log in'
                onPress={handleSubmit}
                loading={login.isPending}
              />

              <View style={styles.footer}>
                <Text style={styles.footerText}>
                  Don&apos;t have an account?
                </Text>
                <Button
                  label='Sign up'
                  onPress={() => navigation.navigate('Signup')}
                  variant='link'
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
