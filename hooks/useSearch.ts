import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import {
  NEWS_PAGE_SIZE,
  searchArticles,
  type SearchNewsFilters,
} from '../services/newsService';

const DEBOUNCE_MS = 500;
const STALE_MS = 2 * 60 * 1000; // 2 menit

/**
 * Pencarian berita dengan debounce 500ms; query aktif jika panjang ≥ 3.
 * Dinamai useNewsSearch agar konsisten dengan layar pencarian.
 */
export function useNewsSearch(searchQuery: string, filters?: SearchNewsFilters) {
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(searchQuery.trim()), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const enabled = debounced.length >= 3;

  const sourceKey = (filters?.sourceIds ?? []).slice().sort().join(',');

  return useInfiniteQuery({
    queryKey: [
      'search',
      debounced,
      sourceKey,
      filters?.fromDate || '',
      filters?.toDate || '',
    ],
    initialPageParam: 1,
    enabled,
    staleTime: STALE_MS,
    queryFn: ({ pageParam }) => {
      const page = pageParam as number;
      return searchArticles(debounced, page, filters);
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
