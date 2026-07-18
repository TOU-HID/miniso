import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GlassDrawer } from '@/shared/components/GlassDrawer';
import { Button } from '@/shared/components/Button';
import { colors, spacing, typography } from '@/shared/theme/theme';

interface FeedDrawerProps {
  visible: boolean;
  onClose: () => void;
  username?: string;
  onLogout: () => void;
}

export function FeedDrawer({ visible, onClose, username, onLogout }: FeedDrawerProps) {
  return (
    <GlassDrawer visible={visible} onClose={onClose}>
      <View style={styles.drawerFlex}>
        <View>
          <Text style={styles.drawerTitle}>Menu</Text>
          {username ? <Text style={styles.drawerUser}>@{username}</Text> : null}
          <View style={styles.drawerDivider} />
        </View>

        <Button label="Log out" variant="primary" onPress={onLogout} />
      </View>
    </GlassDrawer>
  );
}

const styles = StyleSheet.create({
  drawerFlex: { flex: 1, justifyContent: 'space-between' },
  drawerTitle: { ...typography.title, color: colors.accent },
  drawerUser: {
    ...typography.subtitle,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  drawerDivider: {
    height: 1,
    backgroundColor: colors.accent,
    marginTop: spacing.lg,
  },
});
