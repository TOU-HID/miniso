import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { GlassSurface } from '../../../shared/components/GlassSurface';
import { colors, radius, spacing, typography } from '../../../shared/theme/theme';

const MAX_LENGTH = 2000;

interface CreatePostFormProps {
  content: string;
  onChangeContent: (value: string) => void;
  error?: string;
}

export function CreatePostForm({ content, onChangeContent, error }: CreatePostFormProps) {
  return (
    <View>
      <GlassSurface variant="input" radius={radius.lg} borderColor={error ? colors.danger : undefined} contentStyle={styles.content}>
        <TextInput
          value={content}
          onChangeText={onChangeContent}
          placeholder="What's on your mind?"
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={MAX_LENGTH}
          style={styles.input}
          autoFocus
        />
      </GlassSurface>
      <View style={styles.metaRow}>
        {error ? <Text style={styles.error}>{error}</Text> : <View />}
        <Text style={styles.counter}>
          {content.length}/{MAX_LENGTH}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { minHeight: 140, padding: spacing.lg },
  input: { ...typography.body, color: colors.textPrimary, flex: 1, textAlignVertical: 'top' },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  error: { color: colors.danger, fontSize: 13 },
  counter: { color: colors.textMuted, fontSize: 12, marginLeft: 'auto' },
});
