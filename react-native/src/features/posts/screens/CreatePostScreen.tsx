import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '@/shared/navigation/types';
import { Button } from '@/shared/components/Button';
import { GradientBackground } from '@/shared/components/GradientBackground';
import { getApiErrorMessage } from '@/shared/api/errors';
import { useCreatePost } from '@/features/posts/hooks/useCreatePost';
import { useUpdatePost } from '@/features/posts/hooks/useUpdatePost';
import { CreatePostForm } from '@/features/posts/components/CreatePostForm';
import { colors, spacing, typography } from '@/shared/theme/theme';

type Props = NativeStackScreenProps<AppStackParamList, 'CreatePost'>;

export function CreatePostScreen({ navigation, route }: Props) {
  const editingPostId = route.params?.postId;
  const [content, setContent] = useState(route.params?.initialContent ?? '');
  const [error, setError] = useState<string | undefined>();

  const createPost = useCreatePost();
  const updatePost = useUpdatePost();
  const mutation = editingPostId ? updatePost : createPost;

  function handleSubmit() {
    if (!content.trim()) {
      setError('Write something before posting');
      return;
    }
    setError(undefined);

    if (editingPostId) {
      updatePost.mutate(
        { postId: editingPostId, content: content.trim() },
        { onSuccess: () => navigation.goBack() },
      );
    } else {
      createPost.mutate(content.trim(), {
        onSuccess: () => navigation.goBack(),
      });
    }
  }

  return (
    <GradientBackground>
      <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.header}>
            <Text style={styles.cancel} onPress={() => navigation.goBack()}>
              Cancel
            </Text>
            <Text style={styles.title}>{editingPostId ? 'Edit Post' : 'New Post'}</Text>
            <View style={styles.headerSpacer} />
          </View>

          <View style={styles.body}>
            <CreatePostForm content={content} onChangeContent={setContent} error={error} />

            {mutation.isError ? (
              <Text style={styles.apiError}>{getApiErrorMessage(mutation.error)}</Text>
            ) : null}

            <View style={styles.submitButton}>
              <Button label={editingPostId ? 'Save' : 'Post'} onPress={handleSubmit} loading={mutation.isPending} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  cancel: { color: colors.textSecondary, fontSize: 15, width: 70 },
  title: { ...typography.title, fontSize: 16, color: colors.textPrimary },
  headerSpacer: { width: 70 },
  body: { padding: spacing.lg },
  apiError: { color: colors.danger, fontSize: 14, marginTop: spacing.md },
  submitButton: { marginTop: spacing.xl },
});
