import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { FeedTopBar } from '@/features/feed/components/FeedTopBar';
import { UsernameFilterBar } from '@/features/feed/components/UsernameFilterBar';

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
    <View style={[styles.floatingHeader, { paddingTop: insetsTop }]}>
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
