import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updatePost } from '@/features/posts/api/postsApi';
import { mapPostInFeedCaches } from '@/features/feed/utils';

export function useUpdatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, content }: { postId: string; content: string }) => updatePost(postId, content),
    onSuccess: (updated, { postId }) => {
      mapPostInFeedCaches(queryClient, postId, () => updated);
      queryClient.setQueryData(['post', postId], updated);
    },
  });
}
