import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  colors,
  radius,
  spacing,
  typography,
} from '@/shared/theme/theme';

interface UsernameFilterBarProps {
  value: string;
  onChangeText: (value: string) => void;
  /** True while a search-triggered background fetch is in flight for the current text. */
  loading?: boolean;
}

export function UsernameFilterBar({
  value,
  onChangeText,
  loading,
}: UsernameFilterBarProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.at}>@</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder='Filter by username'
        placeholderTextColor={colors.textMuted}
        autoCapitalize='none'
        autoCorrect={false}
        style={styles.input}
      />
      {loading ? (
        <ActivityIndicator size="small" color={colors.accent} style={styles.trailing} />
      ) : value.length > 0 ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={8} style={styles.trailing}>
          <Text style={styles.clear}>✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Matches PostCard's own marginHorizontal/marginVertical exactly, so the gap between
  // this bar and the first post card equals the gap between any two post cards.
  // No shadow.soft here deliberately — FeedScreen animates this bar's opacity for the
  // scroll-collapse effect, and Android's elevation-based shadow doesn't fade in step with
  // opacity, so it leaves a dark smudge over the top bar mid-animation. The border alone
  // gives enough definition.
  wrapper: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 11,
  },
  at: { color: colors.textMuted, fontSize: 16, marginRight: 2 },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  trailing: { marginLeft: spacing.sm },
  clear: { color: colors.textMuted, fontSize: 16 },
});
