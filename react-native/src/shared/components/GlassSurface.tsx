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

// The core glassmorphism primitive: a real backdrop blur (expo-blur) layered under a
// semi-transparent tint + hairline border. Used for the drawer, buttons, and glass-style
// inputs — the top bar/feed filter bar moved to a solid surface (see PostCard) instead.
export function GlassSurface({ variant = 'card', radius = radiusTokens.lg, style, contentStyle, borderColor, children }: GlassSurfaceProps) {
  const tokens = glass[variant];

  return (
    <View style={[{ borderRadius: radius, overflow: 'hidden' }, style]}>
      {/* expo-blur defaults to blurMethod="none" on Android — a plain tinted view with
          no real blur at all, regardless of `intensity`. This is what actually turns the
          blur on; SDK31+ covers effectively every device this app runs on, and falls back
          to the old no-op tint automatically on anything older. blurReductionFactor={1}
          stops Android from halving the requested intensity again on top of that. */}
      <BlurView
        intensity={tokens.intensity}
        tint={tokens.tint}
        blurMethod="dimezisBlurViewSdk31Plus"
        blurReductionFactor={1}
        style={StyleSheet.absoluteFill}
      />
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
