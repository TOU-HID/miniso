import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { EvilIcons } from '@expo/vector-icons';
import { colors } from '../../../shared/theme/theme';

interface LikeButtonProps {
  liked: boolean;
  count: number;
  onPress: () => void;
  disabled?: boolean;
}

// Shared between the feed (PostCard) and the post detail screen so the like control looks
// and behaves identically everywhere. No badge/border — just the icon itself, which
// switches from neutral gray to the accent color when liked.
export function LikeButton({ liked, count, onPress, disabled }: LikeButtonProps) {
  return (
    <Pressable onPress={onPress} disabled={disabled} hitSlop={8} style={styles.row}>
      <EvilIcons name="like" size={24} color={liked ? colors.accent : colors.textSecondary} />
      <Text style={styles.count}>{count}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  count: { fontSize: 14, color: colors.textSecondary, fontWeight: '600' },
});
