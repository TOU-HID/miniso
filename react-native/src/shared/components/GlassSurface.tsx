import React, { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { glass, radius as radiusTokens } from '@/shared/theme/theme';

type GlassVariant = keyof typeof glass;

interface GlassSurfaceProps {
  variant?: GlassVariant;
  radius?: number;
  /** Layout/placement for the glass shell itself (width, margin, flex, position…). */
  style?: StyleProp<ViewStyle>;
  /** Padding/alignment for the content — kept separate from `style` so it never shares
   * a view with the absolutely-positioned blur/tint layers (avoids ambiguous inset behavior). */
  contentStyle?: StyleProp<ViewStyle>;
  /** Overrides the variant's default border color (e.g. a red border for a field error). */
  borderColor?: string;
  children?: ReactNode;
}

// A semi-transparent tint + hairline border, layered via expo-blur's BlurView. Used for
// the drawer, buttons, and glass-style inputs — the top bar/feed filter bar moved to a
// solid surface (see PostCard) instead.
//
// Not an actual frosted-glass blur on Android: real blur there needs blurMethod set to
// one of the "dimezisBlurView*" options, which (as of this expo-blur version) only works
// if the content behind the BlurView is wrapped in a BlurTargetView with a matching ref —
// a real per-screen wiring requirement, not a prop. Without it, those methods silently
// fall back to blurMethod="none" (this default) anyway, so there's no behavior difference
// today; BlurView here is just a semi-transparent tinted panel. Revisit if/when genuine
// blur is worth wiring up BlurTargetView for.
export function GlassSurface({ variant = 'card', radius = radiusTokens.lg, style, contentStyle, borderColor, children }: GlassSurfaceProps) {
  const tokens = glass[variant];

  return (
    <View style={[{ borderRadius: radius, overflow: 'hidden' }, style]}>
      <BlurView intensity={tokens.intensity} tint={tokens.tint} style={StyleSheet.absoluteFill} />
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: tokens.background,
            borderWidth: tokens.borderWidth,
            borderColor: borderColor ?? tokens.border,
            borderRadius: radius,
          },
        ]}
      />
      <View style={contentStyle}>{children}</View>
    </View>
  );
}
