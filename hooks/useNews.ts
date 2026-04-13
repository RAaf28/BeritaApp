import { useInfiniteQuery } from '@tanstack/react-query';
import { getTopHeadlines, NEWS_PAGE_SIZE } from '../services/newsService';

const STALE_MS = 5 * 60 * 1000; // 5 menit

/**
 * Infinite scroll headline per kategori (paginasi NewsAPI).
 */
export function useNewsHeadlines(category: string) {
  return useInfiniteQuery({
    queryKey: ['headlines', 'id', category],
    initialPageParam: 1,
    staleTime: STALE_MS,
    queryFn: async ({ pageParam }) => {
      const page = pageParam as number;
      return getTopHeadlines(category, page);
    },
    getNextPageParam: (lastPage, allPages) => {
      const totalFetched = allPages.reduce(
        (acc, p) => acc + p.articles.length,
        0,
      );
      const totalKnown = lastPage.totalResults > 0;
      const reachedEndByTotal = totalKnown && totalFetched >= lastPage.totalResults;
      const reachedEndByPageSize = lastPage.articles.length < NEWS_PAGE_SIZE;

      if (reachedEndByTotal || reachedEndByPageSize) {
        return undefined;
      }
      return allPages.length + 1;
    },
  });
}
