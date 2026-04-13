import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_PREFIX = '@berita_cache:';

type CacheEnvelope<T> = {
  data: T;
  storedAt: number;
  ttlMs: number;
};

/**
 * Manajer cache berbasis AsyncStorage dengan TTL.
 * Berguna untuk data tambahan / fallback offline selain React Query.
 */
export class CacheManager {
  private key(k: string) {
    return CACHE_PREFIX + k;
  }

  async get<T>(key: string): Promise<T | null> {
    const raw = await AsyncStorage.getItem(this.key(key));
    if (!raw) return null;
    try {
      const env = JSON.parse(raw) as CacheEnvelope<T>;
      if (Date.now() - env.storedAt >= env.ttlMs) {
        await this.remove(key);
        return null;
      }
      return env.data;
    } catch {
      return null;
    }
  }

  async set<T>(key: string, data: T, ttlMs: number): Promise<void> {
    const env: CacheEnvelope<T> = {
      data,
      storedAt: Date.now(),
      ttlMs,
    };
    await AsyncStorage.setItem(this.key(key), JSON.stringify(env));
  }

  async remove(key: string): Promise<void> {
    await AsyncStorage.removeItem(this.key(key));
  }
}

export const cacheManager = new CacheManager();

/**
 * Stale-while-revalidate: jika cache ada tapi kedaluwarsa, data lama dikembalikan dulu
 * sambil memuat ulang di latar belakang.
 */
export async function fetchWithCache<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>,
): Promise<T> {
  const storageKey = CACHE_PREFIX + key;
  const raw = await AsyncStorage.getItem(storageKey);
  let env: CacheEnvelope<T> | null = null;
  if (raw) {
    try {
      env = JSON.parse(raw) as CacheEnvelope<T>;
    } catch {
      env = null;
    }
  }

  const now = Date.now();
  const fresh = env && now - env.storedAt < env.ttlMs;
  if (fresh && env) {
    return env.data;
  }

  if (env) {
    void (async () => {
      try {
        const data = await fetcher();
        const next: CacheEnvelope<T> = {
          data,
          storedAt: Date.now(),
          ttlMs,
        };
        await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* biarkan cache lama */
      }
    })();
    return env.data;
  }

  const data = await fetcher();
  const next: CacheEnvelope<T> = {
    data,
    storedAt: Date.now(),
    ttlMs,
  };
  await AsyncStorage.setItem(storageKey, JSON.stringify(next));
  return data;
}
