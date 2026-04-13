import Constants from 'expo-constants';

/**
 * Membaca konfigurasi NewsAPI dari app.config.js → extra (diisi dari .env saat build/start).
 */
export function getNewsApiKey(): string {
  const manifest = Constants as unknown as {
    expoConfig?: { extra?: Record<string, unknown> };
    manifest2?: { extra?: Record<string, unknown> };
    manifest?: { extra?: Record<string, unknown> };
  };
  const key =
    manifest.expoConfig?.extra?.newsApiKey ??
    manifest.manifest2?.extra?.newsApiKey ??
    manifest.manifest?.extra?.newsApiKey ??
    process.env.EXPO_PUBLIC_NEWS_API_KEY ??
    process.env.NEWS_API_KEY;
  return typeof key === 'string' ? key.trim() : '';
}

export function getNewsApiBaseUrl(): string {
  const manifest = Constants as unknown as {
    expoConfig?: { extra?: Record<string, unknown> };
    manifest2?: { extra?: Record<string, unknown> };
    manifest?: { extra?: Record<string, unknown> };
  };
  const base =
    manifest.expoConfig?.extra?.newsApiBaseUrl ??
    manifest.manifest2?.extra?.newsApiBaseUrl ??
    manifest.manifest?.extra?.newsApiBaseUrl ??
    process.env.EXPO_PUBLIC_NEWS_API_BASE_URL ??
    process.env.NEWS_API_BASE_URL ??
    'https://newsapi.org/v2';
  return String(base).replace(/\/$/, '');
}
