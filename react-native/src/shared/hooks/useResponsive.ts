import { useWindowDimensions } from 'react-native';

// Shortest-side breakpoint used across the app to distinguish phones from
// tablets, regardless of orientation.
const TABLET_BREAKPOINT = 600;

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isTablet = Math.min(width, height) >= TABLET_BREAKPOINT;
  return { width, height, isTablet };
}
