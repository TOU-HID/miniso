import { useInfiniteQuery } from '@tanstack/react-query';
import { getComments } from '@/features/comments/api/commentsApi';

export function useCommentsQuery(postId: string) {
  return useInfiniteQuery({
    queryKey: ['comments', postId],
    queryFn: ({ pageParam }) => getComments(postId, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
  });
}
