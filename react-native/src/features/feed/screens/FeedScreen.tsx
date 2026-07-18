import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '@/shared/navigation/types';
import { useFeedQuery } from '@/features/feed/hooks/useFeedQuery';
import { useLikeMutation } from '@/features/likes/hooks/useLikeMutation';
import { useDeletePost } from '@/features/posts/hooks/useDeletePost';
import { PostCard } from '@/features/feed/components/PostCard';
import { UsernameFilterBar } from '@/features/feed/components/UsernameFilterBar';
import {
  LoadingView,
  ErrorView,
  EmptyView,
} from '@/shared/components/StateViews';
import { GradientBackground } from '@/shared/components/GradientBackground';
import { GlassDrawer } from '@/shared/components/GlassDrawer';
import { Button } from '@/shared/components/Button';
import { getApiErrorMessage } from '@/shared/api/errors';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { Post } from '@/features/feed/types';
import {
  colors,
  radius,
  shadow,
  spacing,
  typography,
} from '@/shared/theme/theme';

type Props = NativeStackScreenProps<AppStackParamList, 'Feed'>;

export function FeedScreen({ navigation }: Props) {
  const [usernameInput, setUsernameInput] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Tracked separately from feed.isRefetching, which flips true for ANY refetch —
  // including the silent one a notification triggers via invalidateQueries — and would
  // otherwise pop the pull-to-refresh spinner for a background update the user didn't ask for.
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  // The top bar + filter bar float in an absolutely-positioned overlay so the feed can
  // scroll underneath them — the list needs top padding matching that overlay's real
  // rendered height, measured via onLayout since it varies with the safe-area inset and
  // the filter bar's collapsed/expanded state, neither of which can be hardcoded.
  const [topBarHeight, setTopBarHeight] = useState(0);
  const [filterBarHeight, setFilterBarHeight] = useState(0);
  const [listPaddingTop, setListPaddingTop] = useState(0);
  const insets = useSafeAreaInsets();
  const debouncedUsername = useDebouncedValue(usernameInput);

  // Drives the filter bar's collapse: 0 = fully shown, 1 = fully hidden. Scrolling further
  // into the list hides it; scrolling back up (or reaching the top) reveals it.
  const collapseAnim = useRef(new Animated.Value(0)).current;
  const collapseTargetRef = useRef(0);
  const lastScrollYRef = useRef(0);
  const [isFilterHidden, setIsFilterHidden] = useState(false);

  function setFilterCollapsed(hidden: boolean) {
    if (collapseTargetRef.current === (hidden ? 1 : 0)) return;
    collapseTargetRef.current = hidden ? 1 : 0;
    setIsFilterHidden(hidden);
    // Snapped instantly, not animated — the filter bar is an opaque, absolutely-positioned
    // overlay painted on top of the list regardless of this padding value, so the jump is
    // masked by its own (smooth, native-driven) fade/slide below rather than being visible
    // on its own. Animating this value in lockstep would mean reading it every frame on
    // the JS thread and re-rendering the whole screen (incl. the FlatList) ~60 times over
    // the animation — that per-frame setState was the actual source of the jank, not
    // useNativeDriver alone.
    setListPaddingTop(insets.top + topBarHeight + (hidden ? 0 : filterBarHeight));

    Animated.timing(collapseAnim, {
      toValue: hidden ? 1 : 0,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const y = event.nativeEvent.contentOffset.y;
    const delta = y - lastScrollYRef.current;
    const SCROLL_THRESHOLD = 8;

    if (y <= 0) {
      setFilterCollapsed(false);
    } else if (delta > SCROLL_THRESHOLD) {
      setFilterCollapsed(true);
    } else if (delta < -SCROLL_THRESHOLD) {
      setFilterCollapsed(false);
    }
    lastScrollYRef.current = y;
  }

  // Syncs the resting padding once the bars' real heights land via onLayout (before any
  // scroll has happened, isFilterHidden is still false here). Scroll-triggered toggles are
  // handled directly inside setFilterCollapsed instead — this only covers the initial case.
  useEffect(() => {
    setListPaddingTop(insets.top + topBarHeight + (isFilterHidden ? 0 : filterBarHeight));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insets.top, topBarHeight, filterBarHeight]);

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
    Alert.alert('Post options', undefined, [
      {
        text: 'Edit',
        onPress: () =>
          navigation.navigate('CreatePost', { postId: post.id, initialContent: post.content }),
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          Alert.alert('Delete post?', 'This cannot be undone.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => deletePost.mutate(post.id) },
          ]);
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  const topBar = (
    <View
      style={[styles.topBar, shadow.soft]}
      onLayout={(e) => setTopBarHeight(e.nativeEvent.layout.height)}
    >
      <View>
        <Text style={styles.title}>MiniSo</Text>
        {currentUser ? (
          <Text style={styles.subtitle}>@{currentUser.username}</Text>
        ) : null}
      </View>
      <Pressable onPress={() => setDrawerOpen(true)} hitSlop={10}>
        <Text style={styles.burger}>☰</Text>
      </Pressable>
    </View>
  );

  // Floats over the feed (rather than sitting in normal flow above it) so it stays fixed
  // in place — solid, not glass — while posts scroll underneath and disappear behind it.
  // The top bar itself always stays put; only the filter bar collapses on scroll.
  const floatingHeader = (
    <View style={[styles.floatingHeader, { paddingTop: insets.top }]}>
      {topBar}
      <Animated.View
        onLayout={(e) => setFilterBarHeight(e.nativeEvent.layout.height)}
        pointerEvents={isFilterHidden ? 'none' : 'auto'}
        style={{
          opacity: collapseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
          transform: [
            {
              translateY: collapseAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -(filterBarHeight || 1)],
              }),
            },
          ],
        }}
      >
        <UsernameFilterBar value={usernameInput} onChangeText={setUsernameInput} />
      </Animated.View>
    </View>
  );

  const drawer = (
    <GlassDrawer visible={drawerOpen} onClose={() => setDrawerOpen(false)}>
      <View style={styles.drawerFlex}>
        <View>
          <Text style={styles.drawerTitle}>Menu</Text>
          {currentUser ? (
            <Text style={styles.drawerUser}>@{currentUser.username}</Text>
          ) : null}
          <View style={styles.drawerDivider} />
        </View>

        <Button
          label='Log out'
          variant='primary'
          onPress={() => {
            setDrawerOpen(false);
            logout.mutate();
          }}
        />
      </View>
    </GlassDrawer>
  );

  if (feed.isLoading) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.flex} edges={['top']}>
          {topBar}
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
          {topBar}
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
      {/* Plain View, not SafeAreaView — floatingHeader and the FlatList must share the
          same y=0-rooted coordinate space (SafeAreaView's own top padding would offset
          FlatList's content but not the absolutely-positioned header, double-applying
          the inset for one and skipping it for the other). The inset is instead applied
          once, explicitly, as floatingHeader's own paddingTop above. */}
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

        {floatingHeader}

        <Pressable
          style={[styles.fabWrapper, styles.fabContent, shadow.floating]}
          onPress={() => navigation.navigate('CreatePost')}
        >
          <Ionicons name='add' size={26} color={colors.textOnAccent} />
        </Pressable>
      </View>
      {drawer}
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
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
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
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
  drawerFlex: { flex: 1, justifyContent: 'space-between' },
  drawerTitle: { ...typography.title, color: colors.accent },
  drawerUser: {
    ...typography.subtitle,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  drawerDivider: {
    height: 1,
    backgroundColor: colors.accent,
    marginTop: spacing.lg,
  },
});
