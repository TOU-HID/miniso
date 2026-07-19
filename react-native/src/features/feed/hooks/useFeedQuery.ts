import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { getPosts } from '@/features/feed/api/feedApi';

const PAGE_SIZE = 10;

export function useFeedQuery(username: string) {
  const normalizedUsername = username.trim() || undefined;

  return useInfiniteQuery({
    queryKey: ['feed', normalizedUsername ?? null],
    queryFn: ({ pageParam }) => getPosts({ page: pageParam, limit: PAGE_SIZE, username: normalizedUsername }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    // The query key changes on every username-filter edit, which TanStack Query treats
    // as a brand new query (no cached data) by default — without this, the feed would
    // flash empty + show the full-screen spinner on every keystroke instead of quietly
    // fetching in the background while the old results stay on screen.
    placeholderData: keepPreviousData,
  });
}
