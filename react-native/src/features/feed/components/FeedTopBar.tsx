import React from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, shadow, spacing, typography } from '@/shared/theme/theme';

interface FeedTopBarProps {
  username?: string;
  onMenuPress: () => void;
  /** Passed through so FloatingFeedHeader can measure its rendered height. */
  onLayout?: (event: LayoutChangeEvent) => void;
}

export function FeedTopBar({ username, onMenuPress, onLayout }: FeedTopBarProps) {
  return (
    <View style={[styles.topBar, shadow.soft]} onLayout={onLayout}>
      <View>
        <Text style={styles.title}>MiniSo</Text>
        {username ? <Text style={styles.subtitle}>@{username}</Text> : null}
      </View>
      <Pressable onPress={onMenuPress} hitSlop={10}>
        <Text style={styles.burger}>☰</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.glassBorder,
  },
  title: { ...typography.display, fontSize: 24, color: colors.accent },
  subtitle: {
    ...typography.subtitle,
    color: colors.textSecondary,
    marginTop: 2,
  },
  burger: { fontSize: 22, color: colors.accent, paddingTop: 2 },
});
