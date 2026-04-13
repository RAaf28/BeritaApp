import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NewsCard } from '../../components/NewsCard';
import { useTheme } from '../../context/ThemeContext';
import { useBookmarks } from '../../hooks/useBookmarks';
import type { Article } from '../../services/newsService';

/**
 * Daftar artikel tersimpan (offline di AsyncStorage).
 */
export default function BookmarksScreen() {
  const { colors } = useTheme();
  const { bookmarks, hydrated, toggleBookmark, isBookmarked } = useBookmarks();
  const styles = createStyles(colors);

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

  if (!hydrated) {
    return (
      <SafeAreaView style={styles.flex} edges={['bottom']}>
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Memuat bookmark…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <SafeAreaView style={styles.flex} edges={['bottom']}>
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Belum ada bookmark</Text>
          <Text style={styles.emptyText}>
            Simpan artikel dari tab Beranda atau Cari dengan ikon bookmark.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <FlatList
        data={bookmarks}
        keyExtractor={(item) => item.url}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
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
    listContent: { paddingTop: 12, paddingBottom: 24 },
    empty: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    emptyText: {
      fontSize: 14,
      color: colors.mutedText,
      textAlign: 'center',
    },
  });
}
