import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadow, spacing, typography } from '@/shared/theme/theme';

export interface ActionSheetAction {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

interface ActionSheetProps {
  visible: boolean;
  title?: string;
  message?: string;
  actions: ActionSheetAction[];
  onCancel: () => void;
}

// Cross-platform replacement for Alert.alert's multi-button form. react-native-web's
// Alert.alert is a complete no-op (`static alert() {}` — see
// node_modules/react-native-web/src/exports/Alert), so anything relying on it (the post
// options menu, the delete confirmation) silently did nothing on web — the button worked,
// the handler ran, the "dialog" just never appeared. Modal, unlike Alert, does work
// correctly on web via react-native-web.
export function ActionSheet({ visible, title, message, actions, onCancel }: ActionSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onCancel}>
        {/* Own Pressable (even with a no-op handler) so RN's responder system consumes the
            tap here instead of it bubbling to the backdrop and dismissing unintentionally. */}
        <Pressable style={[styles.sheet, shadow.floating]} onPress={() => undefined}>
          {title ? <Text style={styles.title}>{title}</Text> : null}
          {message ? <Text style={styles.message}>{message}</Text> : null}
          <View style={styles.actions}>
            {actions.map((action) => (
              <Pressable
                key={action.label}
                onPress={() => {
                  onCancel();
                  action.onPress();
                }}
                style={styles.actionButton}
              >
                <Text style={[styles.actionLabel, action.destructive && styles.destructiveLabel]}>
                  {action.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <Pressable onPress={onCancel} style={[styles.actionButton, styles.cancelButton]}>
            <Text style={styles.cancelLabel}>Cancel</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17,17,17,0.45)',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  sheet: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  title: { ...typography.title, color: colors.textPrimary, textAlign: 'center' },
  message: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  actions: { marginTop: spacing.lg },
  actionButton: {
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.glassBorder,
    alignItems: 'center',
  },
  actionLabel: { ...typography.button, color: colors.textPrimary },
  destructiveLabel: { color: colors.danger },
  cancelButton: { marginTop: spacing.sm, borderTopWidth: 0 },
  cancelLabel: { ...typography.button, color: colors.textSecondary },
});
