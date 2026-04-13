import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

type Props = {
  message: string;
  onRetry?: () => void;
};

/**
 * State error layar penuh dengan opsi coba lagi.
 */
export function ErrorView({ message, onRetry }: Props) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.title}>Terjadi kesalahan</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <TouchableOpacity style={styles.button} onPress={onRetry}>
          <Text style={styles.buttonText}>Coba lagi</Text>
        </TouchableOpacity>
      ) : null}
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
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
      backgroundColor: colors.background,
    },
    title: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 8,
      color: colors.text,
    },
    message: {
      fontSize: 14,
      color: colors.mutedText,
      textAlign: 'center',
      marginBottom: 20,
    },
    button: {
      backgroundColor: colors.primary,
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: 8,
    },
    buttonText: {
      color: colors.onPrimary,
      fontWeight: '600',
    },
  });
}
