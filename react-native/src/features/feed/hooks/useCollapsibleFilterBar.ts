import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

interface UseCollapsibleFilterBarParams {
  insetsTop: number;
}

// Drives FeedScreen's scroll-collapsing filter bar: scrolling further into the list hides
// it, scrolling back up (or reaching the top) reveals it. Lives in a hook rather than
// FloatingFeedHeader itself because the FlatList that triggers it (onScroll) and consumes
// its output (listPaddingTop) are owned by the screen, not the header component.
export function useCollapsibleFilterBar({ insetsTop }: UseCollapsibleFilterBarParams) {
  // The bars float in an absolutely-positioned overlay so the feed can scroll underneath
  // them — the list needs top padding matching that overlay's real rendered height,
  // measured via onLayout since it varies with the safe-area inset and the filter bar's
  // collapsed/expanded state, neither of which can be hardcoded.
  const [topBarHeight, setTopBarHeight] = useState(0);
  const [filterBarHeight, setFilterBarHeight] = useState(0);
  const [listPaddingTop, setListPaddingTop] = useState(0);
  const [isFilterHidden, setIsFilterHidden] = useState(false);

  // Drives the filter bar's collapse: 0 = fully shown, 1 = fully hidden.
  const collapseAnim = useRef(new Animated.Value(0)).current;
  const collapseTargetRef = useRef(0);
  const lastScrollYRef = useRef(0);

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
    setListPaddingTop(insetsTop + topBarHeight + (hidden ? 0 : filterBarHeight));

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
    setListPaddingTop(insetsTop + topBarHeight + (isFilterHidden ? 0 : filterBarHeight));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insetsTop, topBarHeight, filterBarHeight]);

  return {
    listPaddingTop,
    handleScroll,
    collapseAnim,
    isFilterHidden,
    filterBarHeight,
    onTopBarLayout: (height: number) => setTopBarHeight(height),
    onFilterBarLayout: (height: number) => setFilterBarHeight(height),
  };
}
