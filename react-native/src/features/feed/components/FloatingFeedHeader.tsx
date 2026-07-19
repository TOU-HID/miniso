import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { FeedTopBar } from '@/features/feed/components/FeedTopBar';
import { UsernameFilterBar } from '@/features/feed/components/UsernameFilterBar';
import { colors } from '@/shared/theme/theme';

interface FloatingFeedHeaderProps {
  username?: string;
  onMenuPress: () => void;
  filterValue: string;
  onFilterChange: (value: string) => void;
  filterLoading?: boolean;
  insetsTop: number;
  collapseAnim: Animated.Value;
  isFilterHidden: boolean;
  filterBarHeight: number;
  onTopBarLayout: (height: number) => void;
  onFilterBarLayout: (height: number) => void;
}

// Floats over the feed (rather than sitting in normal flow above it) so it stays fixed in
// place — solid, not glass — while posts scroll underneath and disappear behind it. The
// top bar itself always stays put; only the filter bar collapses on scroll (driven by
// useCollapsibleFilterBar in the parent screen — this component is purely presentational).
export function FloatingFeedHeader({
  username,
  onMenuPress,
  filterValue,
  onFilterChange,
  filterLoading,
  insetsTop,
  collapseAnim,
  isFilterHidden,
  filterBarHeight,
  onTopBarLayout,
  onFilterBarLayout,
}: FloatingFeedHeaderProps) {
  return (
    // box-none: this whole overlay sits on top of the FlatList (absolute + zIndex), and
    // without this its transparent regions (the status-bar strip, the margins/gaps around
    // the filter bar's card) would still capture touches — including the touch-and-drag
    // that starts a pull-to-refresh gesture right where a thumb naturally lands at the top
    // of the screen, silently swallowing it before it ever reaches the list. box-none lets
    // those empty areas pass touches through while children (the menu button, the filter
    // input) keep their own normal hit-testing.
    <View style={styles.floatingHeader} pointerEvents="box-none">
      {/* Covers just the status-bar inset — the FlatList underneath is full-bleed to y=0
          for the scroll-collapse effect, so without this, scrolled content shows through
          behind the status bar icons. Kept separate from the top bar/filter bar below (not
          a single backgroundColor spanning the whole header) so posts still hide only
          behind the (opaque) top bar — the filter bar keeps floating over visible,
          scrolling content around/behind its own card, not an oversized solid block. */}
      <View style={{ height: insetsTop, backgroundColor: colors.surface }} pointerEvents="none" />
      <FeedTopBar
        username={username}
        onMenuPress={onMenuPress}
        onLayout={(e) => onTopBarLayout(e.nativeEvent.layout.height)}
      />
      <Animated.View
        onLayout={(e) => onFilterBarLayout(e.nativeEvent.layout.height)}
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
        <UsernameFilterBar value={filterValue} onChangeText={onFilterChange} loading={filterLoading} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
});
