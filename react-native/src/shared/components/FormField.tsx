import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { colors, radius, spacing, typography } from '@/shared/theme/theme';

interface FormFieldProps extends TextInputProps {
  label: string;
  error?: string;
}

export function FormField({ label, error, style, ...inputProps }: FormFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <GlassSurface
        variant="input"
        radius={radius.md}
        borderColor={error ? colors.danger : undefined}
        contentStyle={styles.inputContent}
      >
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          {...inputProps}
        />
      </GlassSurface>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  label: { ...typography.subtitle, color: colors.textSecondary, marginBottom: spacing.sm },
  inputContent: { paddingHorizontal: spacing.lg, paddingVertical: 13 },
  input: { ...typography.body, color: colors.textPrimary, padding: 0 },
  error: { color: colors.danger, fontSize: 13, marginTop: spacing.xs },
});
