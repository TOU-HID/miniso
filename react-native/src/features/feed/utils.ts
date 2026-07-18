import { InfiniteData, QueryClient } from '@tanstack/react-query';
import { PaginatedPosts, Post } from '@/features/feed/types';

type FeedData = InfiniteData<PaginatedPosts>;

// There's no standalone "GET one post" endpoint (plan.md section 5) — PostDetailScreen
// reads the post straight out of whichever feed query it's already cached in, which also
// means likes/comment-count changes made on the detail screen stay in sync with the feed
// automatically, since they're the same cache entries.
export function findPostInFeedCaches(queryClient: QueryClient, postId: string): Post | undefined {
  const allFeedQueries = queryClient.getQueriesData<FeedData>({ queryKey: ['feed'] });
  for (const [, data] of allFeedQueries) {
    const found = data?.pages.flatMap((page) => page.posts).find((post) => post.id === postId);
    if (found) return found;
  }
  return undefined;
}

// Shared by any feature that needs to patch a single post wherever it's currently cached
// across feed queries (e.g. the likes and comments features updating counts in place).
export function mapPostInFeedCaches(queryClient: QueryClient, postId: string, update: (post: Post) => Post): void {
  queryClient.setQueriesData<FeedData>({ queryKey: ['feed'] }, (data) => {
    if (!data) return data;
    return {
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        posts: page.posts.map((post) => (post.id === postId ? update(post) : post)),
      })),
    };
  });
}

// Used after a successful delete — strips the post out of every cached feed query.
export function removePostFromFeedCaches(queryClient: QueryClient, postId: string): void {
  queryClient.setQueriesData<FeedData>({ queryKey: ['feed'] }, (data) => {
    if (!data) return data;
    return {
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        posts: page.posts.filter((post) => post.id !== postId),
      })),
    };
  });
}
