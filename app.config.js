/**
 * Konfigurasi Expo + injeksi variabel lingkungan ke Constants.expoConfig.extra.
 * Salin .env.example menjadi .env dan isi NEWS_API_KEY.
 */
require('dotenv').config();

const NEWS_API_KEY =
  typeof process.env.NEWS_API_KEY === 'string'
    ? process.env.NEWS_API_KEY.trim()
    : '';

const EXPO_PUBLIC_NEWS_API_KEY =
  typeof process.env.EXPO_PUBLIC_NEWS_API_KEY === 'string'
    ? process.env.EXPO_PUBLIC_NEWS_API_KEY.trim()
    : '';

const NEWS_API_BASE_URL =
  typeof process.env.NEWS_API_BASE_URL === 'string'
    ? process.env.NEWS_API_BASE_URL.trim()
    : '';

module.exports = {
  expo: {
    name: 'BeritaApp',
    slug: 'berita-app',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    scheme: 'beritaapp',
    userInterfaceStyle: 'automatic',
    splash: {
      image: './assets/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#0d47a1',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.upnvj.beritaapp',
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#0d47a1',
      },
      package: 'com.upnvj.beritaapp',
    },
    plugins: ['expo-router'],
    extra: {
      newsApiKey: NEWS_API_KEY || EXPO_PUBLIC_NEWS_API_KEY,
      newsApiBaseUrl: NEWS_API_BASE_URL || 'https://newsapi.org/v2',
    },
  },
};
