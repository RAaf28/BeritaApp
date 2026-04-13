import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorView } from '../../components/ErrorView';
import { NewsCard } from '../../components/NewsCard';
import { useTheme } from '../../context/ThemeContext';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useNewsSearch } from '../../hooks/useSearch';
import { getSources, type Article } from '../../services/newsService';

type TimePeriod = 'all' | '1d' | '7d' | '30d';

const TIME_PERIODS: { key: TimePeriod; label: string; days?: number }[] = [
  { key: 'all', label: 'Semua waktu' },
  { key: '1d', label: '24 jam', days: 1 },
  { key: '7d', label: '7 hari', days: 7 },
  { key: '30d', label: '30 hari', days: 30 },
];

function toIsoDate(input: Date): string {
  return input.toISOString().slice(0, 10);
}

function errorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const r = err as { response?: { data?: { message?: string } } };
    const m = r.response?.data?.message;
    if (m) return String(m);
  }
  if (err instanceof Error) return err.message;
  return 'Pencarian gagal.';
}

/**
 * Pencarian berita: debounce & minimal 3 karakter (lihat useNewsSearch).
 */
export default function SearchScreen() {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [sourceIds, setSourceIds] = useState<string[]>([]);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('all');
  const { toggleBookmark, isBookmarked } = useBookmarks();

  const sourcesQuery = useQuery({
    queryKey: ['sources', 'id'],
    staleTime: 15 * 60 * 1000,
    queryFn: () => getSources(),
  });

  const dateFilter = useMemo(() => {
    const selected = TIME_PERIODS.find((item) => item.key === timePeriod);
    if (!selected?.days) {
      return { fromDate: undefined, toDate: undefined };
    }

    const now = new Date();
    const from = new Date(now);
    from.setDate(now.getDate() - selected.days);

    return {
      fromDate: toIsoDate(from),
      toDate: toIsoDate(now),
    };
  }, [timePeriod]);

  const {
    data,
    error,
    isPending,
    isError,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useNewsSearch(query, {
    sourceIds,
    fromDate: dateFilter.fromDate,
    toDate: dateFilter.toDate,
  });

  const enabled = query.trim().length >= 3;
  const articles = data?.pages.flatMap((p) => p.articles) ?? [];
  const sources = sourcesQuery.data ?? [];
  const styles = createStyles(colors);

  const onEndReached = useCallback(() => {
    if (!enabled) return;
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [enabled, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const toggleSource = useCallback((id: string) => {
    setSourceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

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

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder="Ketik minimal 3 huruf…"
          placeholderTextColor={colors.mutedText}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />

        <View style={styles.rowHeader}>
          <Text style={styles.rowLabel}>Periode waktu</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sourcesRow}
        >
          {TIME_PERIODS.map((period) => {
            const selected = period.key === timePeriod;
            return (
              <TouchableOpacity
                key={period.key}
                style={[styles.sourcePill, selected && styles.sourcePillActive]}
                onPress={() => setTimePeriod(period.key)}
              >
                <Text style={[styles.sourceText, selected && styles.sourceTextActive]}>
                  {period.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.rowHeader}>
          <Text style={styles.rowLabel}>Sumber berita</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sourcesRow}
        >
          <TouchableOpacity
            style={[styles.sourcePill, sourceIds.length === 0 && styles.sourcePillActive]}
            onPress={() => setSourceIds([])}
          >
            <Text
              style={[
                styles.sourceText,
                sourceIds.length === 0 && styles.sourceTextActive,
              ]}
            >
              Semua sumber
            </Text>
          </TouchableOpacity>
          {sources.map((source) => {
            const id = source.id ?? '';
            const selected = !!id && sourceIds.includes(id);
            return (
              <TouchableOpacity
                key={source.id ?? source.name}
                style={[styles.sourcePill, selected && styles.sourcePillActive]}
                onPress={() => {
                  if (!id) return;
                  toggleSource(id);
                }}
              >
                <Text style={[styles.sourceText, selected && styles.sourceTextActive]}>
                  {source.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {!enabled ? (
        <View style={styles.hintBox}>
          <Text style={styles.hint}>
            Masukkan setidaknya 3 karakter untuk mencari (debounce 500ms).
          </Text>
        </View>
      ) : null}

      {enabled && isError ? (
        <ErrorView message={errorMessage(error)} onRetry={() => refetch()} />
      ) : null}

      {enabled && !isError && isPending ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0d47a1" />
        </View>
      ) : null}

      {enabled &&
      !isError &&
      !isPending &&
      !isFetching &&
      articles.length === 0 ? (
        <View style={styles.hintBox}>
          <Text style={styles.hint}>Tidak ada artikel untuk kata kunci ini.</Text>
        </View>
      ) : null}

      {enabled && !isError && !isPending && articles.length > 0 ? (
        <FlatList
          data={articles}
          keyExtractor={(item) => item.url}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={styles.footer}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : !hasNextPage && articles.length > 0 ? (
              <View style={styles.footer}>
                <Text style={styles.endText}>Semua hasil pencarian sudah ditampilkan.</Text>
              </View>
            ) : null
          }
        />
      ) : null}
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
    searchBar: {
      padding: 12,
      backgroundColor: colors.surface,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    input: {
      backgroundColor: colors.chip,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 10,
      fontSize: 16,
      color: colors.text,
    },
    rowHeader: {
      marginTop: 10,
      marginBottom: 6,
      paddingHorizontal: 2,
    },
    rowLabel: {
      color: colors.mutedText,
      fontSize: 12,
      fontWeight: '600',
      letterSpacing: 0.2,
    },
    sourcesRow: {
      flexDirection: 'row',
      gap: 8,
      paddingRight: 6,
    },
    sourcePill: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 18,
      backgroundColor: colors.chip,
    },
    sourcePillActive: {
      backgroundColor: colors.chipActive,
    },
    sourceText: {
      fontSize: 13,
      color: colors.text,
      fontWeight: '500',
    },
    sourceTextActive: {
      color: colors.onPrimary,
    },
    hintBox: { padding: 20 },
    hint: { fontSize: 14, color: colors.mutedText, textAlign: 'center' },
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    listContent: { paddingTop: 8, paddingBottom: 24 },
    footer: { paddingVertical: 16 },
    endText: {
      textAlign: 'center',
      color: colors.mutedText,
      fontSize: 13,
    },
  });
}
