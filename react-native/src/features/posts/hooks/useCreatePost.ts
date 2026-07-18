import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createPost } from '@/features/posts/api/postsApi';

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
}
