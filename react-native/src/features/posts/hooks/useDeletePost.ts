import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deletePost } from '@/features/posts/api/postsApi';
import { removePostFromFeedCaches } from '@/features/feed/utils';

export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => deletePost(postId),
    onSuccess: (_data, postId) => {
      removePostFromFeedCaches(queryClient, postId);
      queryClient.removeQueries({ queryKey: ['post', postId] });
    },
  });
}
