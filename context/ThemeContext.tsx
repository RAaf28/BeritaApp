import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';

type ThemeColors = {
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  primary: string;
  border: string;
  chip: string;
  chipActive: string;
  onPrimary: string;
};

type ThemeContextValue = {
  isDark: boolean;
  colors: ThemeColors;
};

const lightColors: ThemeColors = {
  background: '#f5f5f5',
  surface: '#ffffff',
  text: '#212121',
  mutedText: '#607d8b',
  primary: '#0d47a1',
  border: '#e0e0e0',
  chip: '#eceff1',
  chipActive: '#0d47a1',
  onPrimary: '#ffffff',
};

const darkColors: ThemeColors = {
  background: '#121212',
  surface: '#1e1e1e',
  text: '#f1f1f1',
  mutedText: '#b0bec5',
  primary: '#64b5f6',
  border: '#2f2f2f',
  chip: '#2a2a2a',
  chipActive: '#64b5f6',
  onPrimary: '#0d1117',
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const value = useMemo(
    () => ({
      isDark,
      colors: isDark ? darkColors : lightColors,
    }),
    [isDark],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme harus dipakai di dalam ThemeProvider');
  }
  return ctx;
}
