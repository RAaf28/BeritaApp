import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export const NEWS_CATEGORIES = [
  'general',
  'technology',
  'sports',
  'business',
  'health',
] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

const LABELS: Record<NewsCategory, string> = {
  general: 'Umum',
  technology: 'Teknologi',
  sports: 'Olahraga',
  business: 'Bisnis',
  health: 'Kesehatan',
};

type Props = {
  selected: NewsCategory;
  onSelect: (c: NewsCategory) => void;
};

/**
 * Filter kategori horizontal (pill) untuk headline Indonesia.
 */
export function CategoryFilter({ selected, onSelect }: Props) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {NEWS_CATEGORIES.map((cat) => {
          const active = cat === selected;
          return (
            <TouchableOpacity
              key={cat}
              style={[styles.pill, active && styles.pillActive]}
              onPress={() => onSelect(cat)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>
                {LABELS[cat]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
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
    wrap: {
      paddingVertical: 8,
      backgroundColor: colors.surface,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    row: {
      paddingHorizontal: 12,
      gap: 8,
      flexDirection: 'row',
      alignItems: 'center',
    },
    pill: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.chip,
    },
    pillActive: {
      backgroundColor: colors.chipActive,
    },
    pillText: {
      fontSize: 14,
      color: colors.text,
      fontWeight: '500',
    },
    pillTextActive: {
      color: colors.onPrimary,
    },
  });
}
