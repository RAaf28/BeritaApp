import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Article } from '../services/newsService';

const BOOKMARKS_KEY = 'bookmarks';

function parseBookmarks(raw: string | null): Article[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Article[]) : [];
  } catch {
    return [];
  }
}

type BookmarksContextValue = {
  bookmarks: Article[];
  hydrated: boolean;
  toggleBookmark: (article: Article) => void;
  isBookmarked: (url: string) => boolean;
};

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

/**
 * Provider bookmark global agar tab Beranda / Cari / Bookmark memakai state yang sama.
 */
export function BookmarksProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarksState] = useState<Article[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const raw = await AsyncStorage.getItem(BOOKMARKS_KEY);
      if (!cancelled) {
        setBookmarksState(parseBookmarks(raw));
        setHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setBookmarks = useCallback((updater: (prev: Article[]) => Article[]) => {
    setBookmarksState((prev) => {
      const next = updater(prev);
      AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const toggleBookmark = useCallback(
    (article: Article) => {
      setBookmarks((prev) => {
        const exists = prev.some((a) => a.url === article.url);
        if (exists) {
          return prev.filter((a) => a.url !== article.url);
        }
        return [article, ...prev];
      });
    },
    [setBookmarks],
  );

  const isBookmarked = useCallback(
    (url: string) => bookmarks.some((a) => a.url === url),
    [bookmarks],
  );

  const value = useMemo(
    () => ({
      bookmarks,
      hydrated,
      toggleBookmark,
      isBookmarked,
    }),
    [bookmarks, hydrated, toggleBookmark, isBookmarked],
  );

  return (
    <BookmarksContext.Provider value={value}>
      {children}
    </BookmarksContext.Provider>
  );
}

export function useBookmarks(): BookmarksContextValue {
  const ctx = useContext(BookmarksContext);
  if (!ctx) {
    throw new Error('useBookmarks harus dipakai di dalam BookmarksProvider');
  }
  return ctx;
}
