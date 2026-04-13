import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useTheme } from '../context/ThemeContext';

function asString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export default function ArticleScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const url = asString(params.url);
  const title = asString(params.title);
  const source = asString(params.source);
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (!url) {
    return (
      <SafeAreaView style={styles.flex} edges={['bottom']}>
        <View style={styles.center}>
          <Text style={styles.errorText}>URL artikel tidak valid.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <View style={styles.header}>
        <Pressable
          style={styles.iconBtn}
          onPress={() => router.back()}
          accessibilityLabel="Kembali"
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>

        <View style={styles.headerTextWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {title || 'Detail Artikel'}
          </Text>
          {source ? (
            <Text style={styles.source} numberOfLines={1}>
              {source}
            </Text>
          ) : null}
        </View>

        <Pressable
          style={styles.iconBtn}
          onPress={() => {
            Linking.openURL(url).catch(() => {});
          }}
          accessibilityLabel="Buka di browser"
        >
          <Ionicons name="open-outline" size={20} color={colors.text} />
        </Pressable>
      </View>

      <WebView
        source={{ uri: url }}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        )}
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
      paddingHorizontal: 24,
    },
    errorText: {
      color: colors.mutedText,
      fontSize: 15,
      textAlign: 'center',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
      backgroundColor: colors.surface,
      gap: 8,
    },
    headerTextWrap: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
    },
    source: {
      color: colors.mutedText,
      fontSize: 12,
      marginTop: 2,
    },
    iconBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.chip,
    },
    loadingWrap: {
      position: 'absolute',
      top: 0,
      right: 0,
      left: 0,
      bottom: 0,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.background,
    },
  });
}
