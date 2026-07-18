import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Modal, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassSurface } from '@/shared/components/GlassSurface';
import { shadow, spacing } from '@/shared/theme/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = Math.min(300, SCREEN_WIDTH * 0.8);
const OPEN_DURATION = 280;
const CLOSE_DURATION = 220;

interface GlassDrawerProps {
  visible: boolean;
  onClose: () => void;
  children?: ReactNode;
}

// A frosted-glass panel that slides in from the right over a dimming backdrop. Built on
// core Animated (no extra native deps) — Modal handles the overlay + Android back button.
export function GlassDrawer({ visible, onClose, children }: GlassDrawerProps) {
  const translateX = useRef(new Animated.Value(DRAWER_WIDTH)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.timing(translateX, { toValue: 0, duration: OPEN_DURATION, useNativeDriver: true }),
        Animated.timing(backdropOpacity, { toValue: 1, duration: OPEN_DURATION, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateX, { toValue: DRAWER_WIDTH, duration: CLOSE_DURATION, useNativeDriver: true }),
        Animated.timing(backdropOpacity, { toValue: 0, duration: CLOSE_DURATION, useNativeDriver: true }),
      ]).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [visible, translateX, backdropOpacity]);

  if (!mounted) return null;

  return (
    <Modal transparent visible={mounted} onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: backdropOpacity }]} />
      </Pressable>

      <Animated.View style={[styles.drawer, { transform: [{ translateX }] }]}>
        <GlassSurface
          variant="drawer"
          radius={0}
          style={[styles.glassFill, shadow.floating]}
          contentStyle={[styles.content, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.lg }]}
        >
          {children}
        </GlassSurface>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: 'rgba(17,17,17,0.22)' },
  drawer: { position: 'absolute', top: 0, right: 0, bottom: 0, width: DRAWER_WIDTH },
  glassFill: { flex: 1 },
  content: { flex: 1, paddingHorizontal: spacing.lg },
});
