import { useInfiniteQuery } from '@tanstack/react-query';
import { getPosts } from '@/features/feed/api/feedApi';

const PAGE_SIZE = 10;

export function useFeedQuery(username: string) {
  const normalizedUsername = username.trim() || undefined;

  return useInfiniteQuery({
    queryKey: ['feed', normalizedUsername ?? null],
    queryFn: ({ pageParam }) => getPosts({ page: pageParam, limit: PAGE_SIZE, username: normalizedUsername }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
  });
}
