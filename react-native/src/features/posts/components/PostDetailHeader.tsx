import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LikeButton } from '@/features/likes/components/LikeButton';
import { Post } from '@/features/feed/types';
import { formatRelativeTime } from '@/shared/utils/formatTime';
import { colors, radius, shadow, spacing, typography } from '@/shared/theme/theme';

interface PostDetailHeaderProps {
  post: Post;
  isOwner: boolean;
  onOptionsPress: () => void;
  onToggleLike: () => void;
  likePending?: boolean;
}

// Used as PostDetailScreen's CommentList ListHeaderComponent — the post itself, rendered
// above the comment thread.
export function PostDetailHeader({
  post,
  isOwner,
  onOptionsPress,
  onToggleLike,
  likePending,
}: PostDetailHeaderProps) {
  return (
    <View style={styles.postHeaderWrapper}>
      {/* Solid surface, not glass — matches PostCard: dense post text reads best at full
          contrast, glass is reserved for chrome (top/bottom bars, buttons, inputs). */}
      <View style={[styles.postHeaderContent, shadow.soft]}>
        <View style={styles.postHeaderTopRow}>
          <View>
            <Text style={styles.username}>@{post.author.username}</Text>
            <Text style={styles.timestamp}>{formatRelativeTime(post.createdAt)}</Text>
          </View>
          {isOwner ? (
            <Pressable onPress={onOptionsPress} hitSlop={10}>
              <MaterialCommunityIcons name="dots-vertical" size={22} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
        <Text style={styles.postContent}>{post.content}</Text>
        <View style={styles.likeRow}>
          <LikeButton
            liked={post.likedByMe}
            count={post.likeCount}
            onPress={onToggleLike}
            disabled={likePending}
          />
        </View>
      </View>
      <Text style={styles.commentsLabel}>Comments</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  postHeaderWrapper: { padding: spacing.lg },
  postHeaderContent: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    padding: spacing.lg,
  },
  postHeaderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  username: { fontWeight: '700', fontSize: 15, color: colors.textPrimary },
  timestamp: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  postContent: {
    ...typography.body,
    fontSize: 16,
    color: colors.textPrimary,
    marginTop: spacing.md,
    lineHeight: 22,
  },
  likeRow: { marginTop: spacing.lg },
  commentsLabel: {
    marginTop: spacing.lg,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
