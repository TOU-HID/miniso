import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addComment } from '@/features/comments/api/commentsApi';
import { mapPostInFeedCaches } from '@/features/feed/utils';

export function useAddComment(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content: string) => addComment(postId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      mapPostInFeedCaches(queryClient, postId, (post) => ({ ...post, commentCount: post.commentCount + 1 }));
    },
  });
}
