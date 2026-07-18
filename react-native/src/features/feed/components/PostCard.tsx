import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Post } from '@/features/feed/types';
import { formatRelativeTime } from '@/shared/utils/formatTime';
import { LikeButton } from '@/features/likes/components/LikeButton';
import {
  colors,
  radius,
  shadow,
  spacing,
  typography,
} from '@/shared/theme/theme';

interface PostCardProps {
  post: Post;
  onPress: () => void;
  onToggleLike: () => void;
  likePending?: boolean;
  isOwner?: boolean;
  onOptionsPress?: () => void;
}

// Deliberately a plain solid card, not glass — dense post text reads best at full
// contrast; the frosted-glass treatment is reserved for chrome (top bar, inputs, buttons).
export function PostCard({
  post,
  onPress,
  onToggleLike,
  likePending,
  isOwner,
  onOptionsPress,
}: PostCardProps) {
  return (
    <Pressable onPress={onPress} style={[styles.card, shadow.soft]}>
      <View style={styles.headerRow}>
        <Text style={styles.username}>@{post.author.username}</Text>
        <View style={styles.headerRight}>
          <Text style={styles.timestamp}>
            {formatRelativeTime(post.createdAt)}
          </Text>
          {isOwner ? (
            <Pressable
              onPress={onOptionsPress}
              hitSlop={10}
              style={styles.optionsButton}
            >
              <MaterialCommunityIcons
                name='dots-vertical'
                size={20}
                color={colors.textMuted}
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      <Text style={styles.postText}>{post.content}</Text>

      <View style={styles.actionsRow}>
        <LikeButton
          liked={post.likedByMe}
          count={post.likeCount}
          onPress={onToggleLike}
          disabled={likePending}
        />

        <Pressable onPress={onPress} hitSlop={8} style={styles.actionButton}>
          <Text style={styles.actionText}>💬 {post.commentCount}</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  optionsButton: { padding: 2 },
  username: {
    ...typography.subtitle,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  timestamp: { color: colors.textMuted, fontSize: 12 },
  postText: { ...typography.body, color: colors.textPrimary, lineHeight: 21 },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    gap: 24,
  },
  actionButton: { flexDirection: 'row', alignItems: 'center' },
  actionText: { fontSize: 14, color: colors.textSecondary, fontWeight: '600' },
});
