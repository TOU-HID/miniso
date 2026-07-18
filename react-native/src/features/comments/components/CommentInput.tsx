import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { GlassSurface } from '../../../shared/components/GlassSurface';
import { colors, radius, spacing, typography } from '../../../shared/theme/theme';

interface CommentInputProps {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  loading?: boolean;
}

export function CommentInput({ value, onChangeText, onSubmit, loading }: CommentInputProps) {
  const canSubmit = value.trim().length > 0 && !loading;

  return (
    <View style={styles.container}>
      <GlassSurface variant="input" radius={radius.lg} style={styles.inputWrapper} contentStyle={styles.inputContent}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Add a comment…"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          multiline
          maxLength={1000}
        />
        <Pressable onPress={onSubmit} disabled={!canSubmit} hitSlop={8} style={styles.sendButton}>
          {loading ? (
            <ActivityIndicator color={colors.accent} />
          ) : (
            <FontAwesome5 name="location-arrow" size={22} color={canSubmit ? colors.accent : colors.textMuted} />
          )}
        </Pressable>
      </GlassSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  inputWrapper: { width: '100%', minHeight: 40, maxHeight: 80 },
  inputContent: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    paddingVertical: spacing.sm,
  },
  input: { flex: 1, ...typography.body, color: colors.textPrimary, paddingVertical: 0 },
  sendButton: {
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
