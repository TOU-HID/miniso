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
  insetsTop,
  collapseAnim,
  isFilterHidden,
  filterBarHeight,
  onTopBarLayout,
  onFilterBarLayout,
}: FloatingFeedHeaderProps) {
  return (
    <View style={styles.floatingHeader}>
      {/* Covers just the status-bar inset — the FlatList underneath is full-bleed to y=0
          for the scroll-collapse effect, so without this, scrolled content shows through
          behind the status bar icons. Kept separate from the top bar/filter bar below (not
          a single backgroundColor spanning the whole header) so posts still hide only
          behind the (opaque) top bar — the filter bar keeps floating over visible,
          scrolling content around/behind its own card, not an oversized solid block. */}
      <View style={{ height: insetsTop, backgroundColor: colors.surface }} />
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
        <UsernameFilterBar value={filterValue} onChangeText={onFilterChange} />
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
