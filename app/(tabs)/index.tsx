import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CategoryFilter,
  type NewsCategory,
} from '../../components/CategoryFilter';
import { ErrorView } from '../../components/ErrorView';
import { NewsCard } from '../../components/NewsCard';
import { useTheme } from '../../context/ThemeContext';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useNewsHeadlines } from '../../hooks/useNews';
import type { Article } from '../../services/newsService';

function errorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const r = err as { response?: { data?: { message?: string } } };
    const m = r.response?.data?.message;
    if (m) return String(m);
  }
  if (err instanceof Error) return err.message;
  return 'Gagal memuat berita. Periksa koneksi dan API key.';
}

/**
 * Layar utama: filter kategori + daftar headline (infinite scroll + pull-to-refresh).
 */
export default function HomeScreen() {
  const { colors } = useTheme();
  const [category, setCategory] = useState<NewsCategory>('general');
  const { toggleBookmark, isBookmarked } = useBookmarks();
  const styles = createStyles(colors);

  const {
    data,
    error,
    isPending,
    isRefetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useNewsHeadlines(category);

  const articles = useMemo(
    () => data?.pages.flatMap((p) => p.articles) ?? [],
    [data],
  );

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderItem = useCallback(
    ({ item }: { item: Article }) => (
      <NewsCard
        article={item}
        bookmarked={isBookmarked(item.url)}
        onToggleBookmark={() => toggleBookmark(item)}
      />
    ),
    [isBookmarked, toggleBookmark],
  );

  if (isPending && !data) {
    return (
      <SafeAreaView style={styles.center} edges={['bottom']}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.flex} edges={['bottom']}>
        <ErrorView message={errorMessage(error)} onRetry={() => refetch()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <CategoryFilter selected={category} onSelect={setCategory} />
      <FlatList
        data={articles}
        keyExtractor={(item) => item.url}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <ErrorView
              message="Belum ada berita untuk kategori ini. Coba kategori lain atau tarik untuk refresh."
              onRetry={() => refetch()}
            />
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefetching && !isFetchingNextPage}
            onRefresh={() => refetch()}
            tintColor={colors.primary}
          />
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={styles.footer}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : !hasNextPage && articles.length > 0 ? (
            <View style={styles.footer}>
              <Text style={styles.endText}>Semua berita sudah ditampilkan.</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

function createStyles(colors: {
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  primary: string;
  border: string;
  chip: string;
  chipActive: string;
  onPrimary: string;
}) {
  return StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.background,
    },
    listContent: { paddingTop: 12, paddingBottom: 24 },
    emptyBox: { paddingTop: 12 },
    footer: { paddingVertical: 16 },
    endText: {
      textAlign: 'center',
      color: colors.mutedText,
      fontSize: 13,
    },
  });
}
