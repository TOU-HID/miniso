import React, { ReactNode } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { gradient } from '@/shared/theme/theme';

interface GradientBackgroundProps {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

// The colorful "canvas" every screen sits on — glass surfaces need something vibrant
// behind them to blur/tint, otherwise a frosted-glass card over a plain white background
// just looks like a plain gray card.
export function GradientBackground({ style, children }: GradientBackgroundProps) {
  return (
    <LinearGradient colors={gradient.colors} start={gradient.start} end={gradient.end} style={[{ flex: 1 }, style]}>
      {children}
    </LinearGradient>
  );
}
