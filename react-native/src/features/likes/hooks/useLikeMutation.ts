import { InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query';
import { toggleLike } from '@/features/likes/api/likesApi';
import { PaginatedPosts } from '@/features/feed/types';
import { mapPostInFeedCaches } from '@/features/feed/utils';

type FeedData = InfiniteData<PaginatedPosts>;

interface MutationContext {
  previous: [readonly unknown[], FeedData | undefined][];
}

// Optimistic like/unlike toggle (plan.md section 10) — flips instantly in every cached
// feed query that currently holds this post, rolls back on error, then reconciles with
// the server's authoritative liked/likeCount once the response arrives.
export function useLikeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => toggleLike(postId),
    onMutate: async (postId): Promise<MutationContext> => {
      await queryClient.cancelQueries({ queryKey: ['feed'] });

      const previous = queryClient.getQueriesData<FeedData>({ queryKey: ['feed'] });

      mapPostInFeedCaches(queryClient, postId, (post) => ({
        ...post,
        likedByMe: !post.likedByMe,
        likeCount: post.likeCount + (post.likedByMe ? -1 : 1),
      }));

      return { previous };
    },
    onError: (_err, _postId, context) => {
      context?.previous.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSuccess: (result, postId) => {
      mapPostInFeedCaches(queryClient, postId, (post) => ({
        ...post,
        likedByMe: result.liked,
        likeCount: result.likeCount,
      }));
    },
  });
}
