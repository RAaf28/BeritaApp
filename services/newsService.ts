import api from './api';
import { fetchWithCache } from '../utils/cache';

/** Satu artikel dari NewsAPI (disesuaikan untuk UI BeritaApp). */
export type Article = {
  source: { id: string | null; name: string | null };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
};

export type NewsListResponse = {
  articles: Article[];
  totalResults: number;
};

export type SearchNewsFilters = {
  sourceIds?: string[];
  fromDate?: string;
  toDate?: string;
};

function sanitizeArticles(raw: unknown): Article[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (a): a is Article =>
      !!a &&
      typeof a === 'object' &&
      typeof (a as Article).url === 'string' &&
      typeof (a as Article).title === 'string',
  );
}

export const NEWS_PAGE_SIZE = 20;
const NEWS_CACHE_TTL_MS = 10 * 60 * 1000;

const CATEGORY_FALLBACK_QUERY: Record<string, string> = {
  general: 'indonesia',
  technology: 'teknologi',
  sports: 'olahraga',
  business: 'bisnis',
  health: 'kesehatan',
};

/**
 * Headline teratas untuk Indonesia berdasarkan kategori (NewsAPI category).
 */
export async function getTopHeadlines(
  category: string,
  page: number,
): Promise<NewsListResponse> {
  const cacheKey = `top-headlines:${category}:${page}`;

  return fetchWithCache(cacheKey, NEWS_CACHE_TTL_MS, async () => {
    const { data } = await api.get('/top-headlines', {
      params: {
        country: 'id',
        category,
        page,
        pageSize: NEWS_PAGE_SIZE,
      },
    });

    const headlines = sanitizeArticles(data?.articles);
    const totalResults =
      typeof data?.totalResults === 'number' ? data.totalResults : 0;

    if (headlines.length > 0 || page > 1) {
      return {
        articles: headlines,
        totalResults,
      };
    }

    const fallbackQuery = CATEGORY_FALLBACK_QUERY[category] ?? 'indonesia';
    const fallback = await api.get('/everything', {
      params: {
        q: fallbackQuery,
        language: 'id',
        sortBy: 'publishedAt',
        page,
        pageSize: NEWS_PAGE_SIZE,
      },
    });

    return {
      articles: sanitizeArticles(fallback.data?.articles),
      totalResults:
        typeof fallback.data?.totalResults === 'number'
          ? fallback.data.totalResults
          : 0,
    };
  });
}

/**
 * Pencarian artikel (endpoint everything).
 */
export async function searchArticles(
  query: string,
  page: number,
  filters?: SearchNewsFilters,
): Promise<NewsListResponse> {
  const sourceKey = (filters?.sourceIds ?? []).slice().sort().join(',');

  const cacheKey = [
    'search',
    query.toLowerCase(),
    page,
    sourceKey,
    filters?.fromDate || '',
    filters?.toDate || '',
  ].join(':');

  return fetchWithCache(cacheKey, NEWS_CACHE_TTL_MS, async () => {
    const { data } = await api.get('/everything', {
      params: {
        q: query,
        language: 'id',
        sortBy: 'publishedAt',
        sources: sourceKey || undefined,
        from: filters?.fromDate || undefined,
        to: filters?.toDate || undefined,
        page,
        pageSize: NEWS_PAGE_SIZE,
      },
    });
    return {
      articles: sanitizeArticles(data?.articles),
      totalResults: typeof data?.totalResults === 'number' ? data.totalResults : 0,
    };
  });
}

export type NewsSource = {
  id: string | null;
  name: string;
  description: string;
  url: string;
  category: string;
  language: string;
  country: string;
};

function sanitizeSources(raw: unknown): NewsSource[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (s: unknown): s is NewsSource =>
      !!s &&
      typeof s === 'object' &&
      typeof (s as NewsSource).name === 'string' &&
      typeof (s as NewsSource).id === 'string' &&
      (s as NewsSource).id.trim().length > 0 &&
      (s as NewsSource).country === 'id' &&
      (s as NewsSource).language === 'id',
  );
}

/**
 * Daftar sumber berita (opsional untuk filter lanjutan).
 */
export async function getSources(category?: string): Promise<NewsSource[]> {
  const cacheKey = `sources:${category || 'all'}`;

  return fetchWithCache(cacheKey, NEWS_CACHE_TTL_MS, async () => {
    const { data } = await api.get('/sources', {
      params: {
        category: category || undefined,
        language: 'id',
        country: 'id',
      },
    });

    return sanitizeSources(data?.sources);
  });
}
