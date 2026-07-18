import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { colors, radius, shadow, typography } from '@/shared/theme/theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'link';
}

export function Button({
  label,
  onPress,
  loading,
  disabled,
  variant = 'primary',
}: ButtonProps) {
  const isDisabled = disabled || loading;

  if (variant === 'primary') {
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        style={({ pressed }) => [
          styles.primary,
          isDisabled && styles.disabled,
          pressed && !isDisabled && styles.pressed,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={colors.textOnAccent} />
        ) : (
          <Text style={styles.primaryLabel}>{label}</Text>
        )}
      </Pressable>
    );
  }

  // Plain text, no background/border/shadow at all — for low-emphasis actions like a
  // "switch to signup" link, where a button-shaped chrome would overstate its importance.
  if (variant === 'link') {
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        hitSlop={8}
        style={({ pressed }) => [
          isDisabled && styles.disabled,
          pressed && !isDisabled && styles.linkPressed,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={colors.accent} />
        ) : (
          <Text style={styles.linkLabel}>{label}</Text>
        )}
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
      ]}
    >
      <GlassSurface
        variant='card'
        radius={radius.pill}
        contentStyle={styles.glassButtonContent}
      >
        {loading ? (
          <ActivityIndicator color={colors.accent} />
        ) : (
          <Text
            style={[
              styles.glassLabel,
              variant === 'danger' && styles.dangerLabel,
            ]}
          >
            {label}
          </Text>
        )}
      </GlassSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primary: {
    backgroundColor: colors.accent,
    paddingVertical: 15,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  primaryLabel: { color: colors.textOnAccent, ...typography.button },
  glassButtonContent: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassLabel: { color: colors.accent, ...typography.button },
  // Deliberate exception: destructive actions (logout) stay red for the standard warning
  // convention — overriding this to the accent color would remove that visual signal.
  dangerLabel: { color: colors.danger },
  linkLabel: { color: colors.accent, ...typography.button },
  linkPressed: { opacity: 0.6 },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});
