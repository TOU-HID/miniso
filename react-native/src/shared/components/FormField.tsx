import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { colors, radius, spacing, typography } from '@/shared/theme/theme';

interface FormFieldProps extends TextInputProps {
  label: string;
  error?: string;
}

export function FormField({
  label,
  error,
  style,
  secureTextEntry,
  ...inputProps
}: FormFieldProps) {
  // Only relevant when the field is a password field in the first place — untouched for
  // every other FormField usage (username, email, etc).
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <GlassSurface
        variant='input'
        radius={radius.md}
        borderColor={error ? colors.danger : undefined}
        contentStyle={styles.inputContent}
      >
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={colors.textMuted}
          autoCapitalize='none'
          autoCorrect={false}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          {...inputProps}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setIsPasswordVisible((v) => !v)}
            hitSlop={8}
            style={styles.eyeButton}
          >
            <Ionicons
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </GlassSurface>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  label: {
    ...typography.subtitle,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  inputContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 13,
  },
  input: { flex: 1, ...typography.body, color: colors.textPrimary, padding: 0 },
  eyeButton: { marginLeft: spacing.sm },
  error: { color: colors.danger, fontSize: 13, marginTop: spacing.xs },
});
