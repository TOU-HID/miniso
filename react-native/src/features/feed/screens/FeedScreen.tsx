import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '@/shared/navigation/types';
import { useFeedQuery } from '@/features/feed/hooks/useFeedQuery';
import { useCollapsibleFilterBar } from '@/features/feed/hooks/useCollapsibleFilterBar';
import { useLikeMutation } from '@/features/likes/hooks/useLikeMutation';
import { useDeletePost } from '@/features/posts/hooks/useDeletePost';
import { PostCard } from '@/features/feed/components/PostCard';
import { FeedTopBar } from '@/features/feed/components/FeedTopBar';
import { FloatingFeedHeader } from '@/features/feed/components/FloatingFeedHeader';
import { FeedDrawer } from '@/features/feed/components/FeedDrawer';
import { ActionSheet } from '@/shared/components/ActionSheet';
import {
  LoadingView,
  ErrorView,
  EmptyView,
} from '@/shared/components/StateViews';
import { GradientBackground } from '@/shared/components/GradientBackground';
import { getApiErrorMessage } from '@/shared/api/errors';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { Post } from '@/features/feed/types';
import { colors, radius, shadow, spacing } from '@/shared/theme/theme';

type Props = NativeStackScreenProps<AppStackParamList, 'Feed'>;

export function FeedScreen({ navigation }: Props) {
  const [usernameInput, setUsernameInput] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Tracked separately from feed.isRefetching, which flips true for ANY refetch —
  // including the silent one a notification triggers via invalidateQueries — and would
  // otherwise pop the pull-to-refresh spinner for a background update the user didn't ask for.
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const [optionsTarget, setOptionsTarget] = useState<Post | null>(null);
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<Post | null>(null);
  const insets = useSafeAreaInsets();
  const debouncedUsername = useDebouncedValue(usernameInput);

  const {
    listPaddingTop,
    handleScroll,
    collapseAnim,
    isFilterHidden,
    filterBarHeight,
    onTopBarLayout,
    onFilterBarLayout,
  } = useCollapsibleFilterBar({ insetsTop: insets.top });

  const currentUser = useAuthStore((s) => s.user);
  const feed = useFeedQuery(debouncedUsername);
  const likeMutation = useLikeMutation();
  const deletePost = useDeletePost();
  const logout = useLogout();

  const posts: Post[] = feed.data?.pages.flatMap((page) => page.posts) ?? [];

  async function handleManualRefresh() {
    setIsManualRefreshing(true);
    try {
      await feed.refetch();
    } finally {
      setIsManualRefreshing(false);
    }
  }

  function handlePostOptions(post: Post) {
    setOptionsTarget(post);
  }

  function handleLogout() {
    setDrawerOpen(false);
    logout.mutate();
  }

  const drawer = (
    <FeedDrawer
      visible={drawerOpen}
      onClose={() => setDrawerOpen(false)}
      username={currentUser?.username}
      onLogout={handleLogout}
    />
  );

  if (feed.isLoading) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.flex} edges={['top']}>
          <FeedTopBar username={currentUser?.username} onMenuPress={() => setDrawerOpen(true)} />
          <LoadingView label='Loading feed…' />
        </SafeAreaView>
        {drawer}
      </GradientBackground>
    );
  }

  if (feed.isError) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.flex} edges={['top']}>
          <FeedTopBar username={currentUser?.username} onMenuPress={() => setDrawerOpen(true)} />
          <ErrorView
            message={getApiErrorMessage(feed.error)}
            onRetry={() => feed.refetch()}
          />
        </SafeAreaView>
        {drawer}
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      {/* Plain View, not SafeAreaView — FloatingFeedHeader and the FlatList must share the
          same y=0-rooted coordinate space (SafeAreaView's own top padding would offset
          FlatList's content but not the absolutely-positioned header, double-applying
          the inset for one and skipping it for the other). The inset is instead applied
          once, explicitly, as FloatingFeedHeader's own paddingTop. */}
      <View style={styles.flex}>
        <FlatList
          data={posts}
          keyExtractor={(post) => post.id}
          contentContainerStyle={[
            styles.listContent,
            { paddingTop: listPaddingTop },
          ]}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onPress={() =>
                navigation.navigate('PostDetail', { postId: item.id })
              }
              onToggleLike={() => likeMutation.mutate(item.id)}
              isOwner={currentUser?.id === item.author.id}
              onOptionsPress={() => handlePostOptions(item)}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={isManualRefreshing}
              onRefresh={handleManualRefresh}
              tintColor={colors.textPrimary}
              colors={[colors.accent]}
              // Without this the spinner draws at the FlatList's own top edge, which sits
              // directly underneath FloatingFeedHeader (an opaque, absolutely-positioned
              // overlay) — it renders, just hidden behind the header. This pushes it down
              // to where the visible list content actually starts.
              progressViewOffset={listPaddingTop}
            />
          }
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (feed.hasNextPage && !feed.isFetchingNextPage) {
              feed.fetchNextPage();
            }
          }}
          ListEmptyComponent={
            <EmptyView
              title={
                debouncedUsername
                  ? `No posts from @${debouncedUsername}`
                  : 'No posts yet'
              }
              message={
                debouncedUsername
                  ? undefined
                  : 'Be the first to post something!'
              }
            />
          }
          ListFooterComponent={feed.isFetchingNextPage ? <LoadingView /> : null}
        />

        <FloatingFeedHeader
          username={currentUser?.username}
          onMenuPress={() => setDrawerOpen(true)}
          filterValue={usernameInput}
          onFilterChange={setUsernameInput}
          filterLoading={feed.isPlaceholderData}
          insetsTop={insets.top}
          collapseAnim={collapseAnim}
          isFilterHidden={isFilterHidden}
          filterBarHeight={filterBarHeight}
          onTopBarLayout={onTopBarLayout}
          onFilterBarLayout={onFilterBarLayout}
        />

        <Pressable
          style={[styles.fabWrapper, styles.fabContent, shadow.floating]}
          onPress={() => navigation.navigate('CreatePost')}
        >
          <Ionicons name='add' size={26} color={colors.textOnAccent} />
        </Pressable>
      </View>
      {drawer}
      <ActionSheet
        visible={optionsTarget !== null}
        actions={[
          {
            label: 'Edit',
            onPress: () => {
              if (optionsTarget) {
                navigation.navigate('CreatePost', {
                  postId: optionsTarget.id,
                  initialContent: optionsTarget.content,
                });
              }
            },
          },
          {
            label: 'Delete',
            destructive: true,
            onPress: () => setConfirmDeleteTarget(optionsTarget),
          },
        ]}
        onCancel={() => setOptionsTarget(null)}
      />
      <ActionSheet
        visible={confirmDeleteTarget !== null}
        title="Delete post?"
        message="This cannot be undone."
        actions={[
          {
            label: 'Delete',
            destructive: true,
            onPress: () => {
              if (confirmDeleteTarget) deletePost.mutate(confirmDeleteTarget.id);
            },
          },
        ]}
        onCancel={() => setConfirmDeleteTarget(null)}
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  listContent: { paddingBottom: spacing.md, flexGrow: 1 },
  fabWrapper: { position: 'absolute', right: spacing.xl, bottom: spacing.xxl },
  fabContent: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
