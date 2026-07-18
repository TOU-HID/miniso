import { useQuery } from '@tanstack/react-query';
import { getPost } from '@/features/posts/api/postsApi';

// Fallback fetch for PostDetailScreen when the post isn't already sitting in a feed
// query's cache (e.g. opened straight from a notification tap after a cold start) —
// see findPostInFeedCaches in features/feed/utils.ts for the primary, no-network path.
export function usePostQuery(postId: string, enabled: boolean) {
  return useQuery({
    queryKey: ['post', postId],
    queryFn: () => getPost(postId),
    enabled,
  });
}
