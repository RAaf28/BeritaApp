import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getNewsApiBaseUrl, getNewsApiKey } from '../utils/config';

/** Opsional: override kunci API dari perangkat (praktik kursus: "token" disimpan lokal). */
export const ASYNC_STORAGE_API_KEY = 'news_api_key';

const api = axios.create({
  baseURL: getNewsApiBaseUrl(),
  timeout: 25_000,
});

/**
 * NewsAPI memakai header X-Api-Key (bukan Bearer).
 * Interceptor membaca kunci dari AsyncStorage jika ada, jika tidak dari expo-constants.
 */
api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const stored = await AsyncStorage.getItem(ASYNC_STORAGE_API_KEY);
  const key = stored?.trim() || getNewsApiKey();
  if (key) {
    config.headers = config.headers ?? {};
    if (typeof config.headers.set === 'function') {
      config.headers.set('X-Api-Key', key);
    } else {
      (config.headers as Record<string, string>)['X-Api-Key'] = key;
    }

    // Fallback: beberapa environment mobile/proxy dapat menghilangkan custom header.
    // NewsAPI juga menerima apiKey pada query string.
    if (config.params instanceof URLSearchParams) {
      if (!config.params.has('apiKey')) config.params.set('apiKey', key);
    } else {
      const params =
        config.params && typeof config.params === 'object' ? config.params : {};
      if (!('apiKey' in (params as Record<string, unknown>))) {
        (params as Record<string, unknown>).apiKey = key;
      }
      config.params = params;
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Kunci tidak valid — hapus override lokal agar bisa fallback ke .env
      await AsyncStorage.removeItem(ASYNC_STORAGE_API_KEY);
    }
    return Promise.reject(error);
  },
);

export default api;
