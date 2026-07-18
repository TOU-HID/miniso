import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { AppStackParamList } from '@/shared/navigation/types';
import { findPostInFeedCaches } from '@/features/feed/utils';
import { formatRelativeTime } from '@/shared/utils/formatTime';
import { useLikeMutation } from '@/features/likes/hooks/useLikeMutation';
import { LikeButton } from '@/features/likes/components/LikeButton';
import { useCommentsQuery } from '@/features/comments/hooks/useCommentsQuery';
import { usePostQuery } from '@/features/posts/hooks/usePostQuery';
import { useDeletePost } from '@/features/posts/hooks/useDeletePost';
import { useAddComment } from '@/features/comments/hooks/useAddComment';
import { CommentList } from '@/features/comments/components/CommentList';
import { CommentInput } from '@/features/comments/components/CommentInput';
import { LoadingView, ErrorView } from '@/shared/components/StateViews';
import { GradientBackground } from '@/shared/components/GradientBackground';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getApiErrorMessage } from '@/shared/api/errors';
import { useAuthStore } from '@/features/auth/store/authStore';
import {
  colors,
  radius,
  shadow,
  spacing,
  typography,
} from '@/shared/theme/theme';

type Props = NativeStackScreenProps<AppStackParamList, 'PostDetail'>;

export function PostDetailScreen({ route, navigation }: Props) {
  const { postId } = route.params;
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);

  const [post, setPost] = useState(() =>
    findPostInFeedCaches(queryClient, postId),
  );
  const [commentText, setCommentText] = useState('');

  const likeMutation = useLikeMutation();
  const addComment = useAddComment(postId);
  const deletePostMutation = useDeletePost();
  const commentsQuery = useCommentsQuery(postId);
  // Falls back to a network fetch only when the post wasn't already in a feed cache
  // (e.g. opened straight from a notification tap) — a no-op request otherwise.
  const postQuery = usePostQuery(postId, !post);

  useEffect(() => {
    if (postQuery.data) setPost(postQuery.data);
  }, [postQuery.data]);

  // Re-syncs from the feed cache whenever this screen regains focus, so an edit made on
  // CreatePostScreen (which stays mounted underneath, then goes back) shows up here too.
  useFocusEffect(
    useCallback(() => {
      const cached = findPostInFeedCaches(queryClient, postId);
      if (cached) setPost(cached);
    }, [queryClient, postId]),
  );

  const comments =
    commentsQuery.data?.pages.flatMap((page) => page.comments) ?? [];

  const isOwner = currentUser?.id === post?.author.id;

  function handlePostOptions() {
    if (!post) return;
    Alert.alert('Post options', undefined, [
      {
        text: 'Edit',
        onPress: () =>
          navigation.navigate('CreatePost', {
            postId: post.id,
            initialContent: post.content,
          }),
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          Alert.alert('Delete post?', 'This cannot be undone.', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () =>
                deletePostMutation.mutate(postId, {
                  onSuccess: () => navigation.goBack(),
                }),
            },
          ]);
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  function handleToggleLike() {
    if (!post) return;
    const wasLiked = post.likedByMe;
    const previousCount = post.likeCount;

    setPost((p) =>
      p
        ? {
            ...p,
            likedByMe: !wasLiked,
            likeCount: p.likeCount + (wasLiked ? -1 : 1),
          }
        : p,
    );

    likeMutation.mutate(postId, {
      onSuccess: (result) =>
        setPost((p) =>
          p
            ? { ...p, likedByMe: result.liked, likeCount: result.likeCount }
            : p,
        ),
      onError: () =>
        setPost((p) =>
          p ? { ...p, likedByMe: wasLiked, likeCount: previousCount } : p,
        ),
    });
  }

  function handleAddComment() {
    const content = commentText.trim();
    if (!content) return;

    addComment.mutate(content, {
      onSuccess: () => {
        setCommentText('');
        setPost((p) => (p ? { ...p, commentCount: p.commentCount + 1 } : p));
      },
    });
  }

  if (!post) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.flex} edges={['top']}>
          {postQuery.isLoading ? (
            <LoadingView label='Loading post…' />
          ) : (
            <ErrorView
              message={
                postQuery.isError
                  ? getApiErrorMessage(postQuery.error)
                  : 'This post could not be found.'
              }
              onRetry={
                postQuery.isError ? () => postQuery.refetch() : undefined
              }
            />
          )}
        </SafeAreaView>
      </GradientBackground>
    );
  }

  const header = (
    <View style={styles.postHeaderWrapper}>
      {/* Solid surface, not glass — matches PostCard: dense post text reads best at full
          contrast, glass is reserved for chrome (top/bottom bars, buttons, inputs). */}
      <View style={[styles.postHeaderContent, shadow.soft]}>
        <View style={styles.postHeaderTopRow}>
          <View>
            <Text style={styles.username}>@{post.author.username}</Text>
            <Text style={styles.timestamp}>
              {formatRelativeTime(post.createdAt)}
            </Text>
          </View>
          {isOwner ? (
            <Pressable onPress={handlePostOptions} hitSlop={10}>
              <MaterialCommunityIcons
                name='dots-vertical'
                size={22}
                color={colors.textMuted}
              />
            </Pressable>
          ) : null}
        </View>
        <Text style={styles.postContent}>{post.content}</Text>
        <View style={styles.likeRow}>
          <LikeButton
            liked={post.likedByMe}
            count={post.likeCount}
            onPress={handleToggleLike}
            disabled={likeMutation.isPending}
          />
        </View>
      </View>
      <Text style={styles.commentsLabel}>Comments</Text>
    </View>
  );

  return (
    <GradientBackground>
      <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={12}
            style={styles.headerBack}
          >
            <MaterialCommunityIcons
              name='arrow-u-left-top-bold'
              size={24}
              color={colors.accent}
            />
          </Pressable>
          <Text style={styles.headerTitle}>Post</Text>
          <View style={styles.headerSpacer} />
        </View>

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {commentsQuery.isLoading ? (
            <LoadingView label='Loading comments…' />
          ) : commentsQuery.isError ? (
            <ErrorView
              message={getApiErrorMessage(commentsQuery.error)}
              onRetry={() => commentsQuery.refetch()}
            />
          ) : (
            <CommentList
              comments={comments}
              onEndReached={() => {
                if (
                  commentsQuery.hasNextPage &&
                  !commentsQuery.isFetchingNextPage
                ) {
                  commentsQuery.fetchNextPage();
                }
              }}
              isFetchingNextPage={commentsQuery.isFetchingNextPage}
              ListHeaderComponent={header}
            />
          )}

          <CommentInput
            value={commentText}
            onChangeText={setCommentText}
            onSubmit={handleAddComment}
            loading={addComment.isPending}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerBack: {
    width: 70,
    alignItems: 'flex-start',
  },
  headerTitle: { ...typography.title, fontSize: 16, color: colors.textPrimary },
  headerSpacer: { width: 70 },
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
  likeText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  likeTextActive: { color: colors.like },
  commentsLabel: {
    marginTop: spacing.lg,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
