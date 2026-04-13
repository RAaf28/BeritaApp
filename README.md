# BeritaApp

BeritaApp adalah aplikasi berita mobile berbasis Expo dan React Native yang menampilkan berita dari NewsAPI, mendukung pencarian, bookmark offline, detail artikel dengan WebView, dan tema gelap otomatis.

## Fitur

- Home screen berita berdasarkan kategori: General, Technology, Sports, Business, Health.
- Search dengan debounce 500ms.
- Filter berita berdasarkan sumber Indonesia dan rentang waktu berbasis chip button.
- Multi-select sumber berita.
- Detail artikel di dalam aplikasi menggunakan WebView.
- Bookmark tersimpan di AsyncStorage dan bisa diakses offline.
- Pull-to-refresh dan infinite scroll.
- Offline mode dengan cached data.
- Dark mode otomatis menggunakan `useColorScheme` dan React Context.
- Share artikel menggunakan `expo-sharing`.

## Tech Stack

- Expo SDK 51
- React Native 0.74
- Expo Router
- TanStack React Query
- Axios
- AsyncStorage
- React Native WebView

## Prasyarat

- Node.js 18+.
- npm.
- Akun dan API key dari [NewsAPI](https://newsapi.org/).

## Instalasi

Clone repo ini lalu install dependency:

```bash
npm install
```

## Konfigurasi Environment

Buat file `.env` di root project dan isi API key berikut:

```env
NEWS_API_KEY=your_newsapi_key
NEWS_API_BASE_URL=https://newsapi.org/v2
```

Jika diperlukan, kamu juga bisa memakai:

```env
EXPO_PUBLIC_NEWS_API_KEY=your_newsapi_key
EXPO_PUBLIC_NEWS_API_BASE_URL=https://newsapi.org/v2
```

## Menjalankan Aplikasi

```bash
npm start
```

Perintah tambahan:

```bash
npm run android
npm run ios
npm run web
```

## Lint

```bash
npm run lint
```

## Struktur Fitur Utama

- `app/(tabs)/index.tsx` untuk layar beranda.
- `app/(tabs)/search.tsx` untuk pencarian dan filter.
- `app/article.tsx` untuk detail artikel WebView.
- `context/BookmarksContext.tsx` untuk bookmark offline.
- `context/ThemeContext.tsx` untuk dark mode.
- `services/newsService.ts` untuk request ke NewsAPI dan cache.

## Catatan

- Daftar sumber berita dibatasi ke sumber Indonesia (`country=id`, `language=id`).
- Data berita dan source memakai cache lokal agar tetap usable saat offline atau koneksi lambat.
- Bookmark tersimpan lokal, jadi tetap tersedia setelah aplikasi ditutup.
