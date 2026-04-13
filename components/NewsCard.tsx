import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import type { Article } from '../services/newsService';

type Props = {
  article: Article;
  bookmarked: boolean;
  onToggleBookmark: () => void;
};

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(d);
  } catch {
    return iso;
  }
}

/**
 * Kartu berita: gambar, sumber, tanggal, judul, deskripsi, ikon bookmark.
 * Bookmark dipisah dari area tap buka artikel agar tidak bentrok di Android.
 */
export function NewsCard({ article, bookmarked, onToggleBookmark }: Props) {
  const { colors } = useTheme();
  const router = useRouter();
  const dateLabel = useMemo(
    () => formatDate(article.publishedAt),
    [article.publishedAt],
  );
  const styles = createStyles(colors);

  const openArticle = () => {
    if (!article.url) return;
    router.push({
      pathname: '/article',
      params: {
        url: article.url,
        title: article.title,
        source: article.source?.name ?? 'Sumber tidak diketahui',
      },
    });
  };

  const shareArticle = async () => {
    try {
      const available = await Sharing.isAvailableAsync();
      if (!available || !FileSystem.cacheDirectory) return;

      const fileUri = `${FileSystem.cacheDirectory}article-${Date.now()}.txt`;
      const shareText = `${article.title}\n${article.url}`;

      await FileSystem.writeAsStringAsync(fileUri, shareText, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/plain',
        dialogTitle: 'Bagikan artikel',
      });
    } catch {
      // noop
    }
  };

  return (
    <View style={styles.card}>
      <Pressable
        style={({ pressed }) => [pressed && styles.pressed]}
        onPress={openArticle}
        android_ripple={{ color: '#e3f2fd' }}
      >
        {article.urlToImage ? (
          <Image
            source={{ uri: article.urlToImage }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Ionicons name="image-outline" size={32} color="#90a4ae" />
          </View>
        )}
        <View style={styles.body}>
          <Text style={styles.source} numberOfLines={1}>
            {article.source?.name ?? 'Sumber tidak diketahui'}
          </Text>
          <Text style={styles.date}>{dateLabel}</Text>
          <Text style={styles.title} numberOfLines={3}>
            {article.title}
          </Text>
          {article.description ? (
            <Text style={styles.desc} numberOfLines={3}>
              {article.description}
            </Text>
          ) : null}
        </View>
      </Pressable>
      <Pressable
        style={styles.bookmarkBtn}
        onPress={onToggleBookmark}
        hitSlop={12}
        accessibilityLabel={bookmarked ? 'Hapus bookmark' : 'Tambah bookmark'}
      >
        <Ionicons
          name={bookmarked ? 'bookmark' : 'bookmark-outline'}
          size={22}
          color={bookmarked ? colors.primary : colors.mutedText}
        />
      </Pressable>
      <Pressable
        style={styles.shareBtn}
        onPress={() => {
          void shareArticle();
        }}
        hitSlop={12}
        accessibilityLabel="Bagikan artikel"
      >
        <Ionicons name="share-social-outline" size={20} color={colors.mutedText} />
      </Pressable>
    </View>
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
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      marginHorizontal: 16,
      marginBottom: 12,
      overflow: 'hidden',
      elevation: 2,
      shadowColor: '#000',
      shadowOpacity: 0.08,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
      position: 'relative',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    pressed: {
      opacity: 0.92,
    },
    image: {
      width: '100%',
      height: 160,
      backgroundColor: colors.chip,
    },
    imagePlaceholder: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    body: {
      padding: 12,
      paddingRight: 78,
    },
    source: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.primary,
    },
    date: {
      fontSize: 12,
      color: colors.mutedText,
      marginTop: 4,
      marginBottom: 6,
    },
    title: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      lineHeight: 22,
    },
    desc: {
      marginTop: 6,
      fontSize: 14,
      color: colors.mutedText,
      lineHeight: 20,
    },
    bookmarkBtn: {
      position: 'absolute',
      top: 10,
      right: 10,
      padding: 6,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    shareBtn: {
      position: 'absolute',
      top: 10,
      right: 44,
      padding: 6,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
  });
}
