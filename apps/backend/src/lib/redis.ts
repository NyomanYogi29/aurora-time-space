import { requireEnv } from "@aurora/env";
import { Redis } from "@upstash/redis";

const KEY_PREFIX = "aurora:";
export const DEFAULT_CACHE_TTL_SECONDS = 180;

let redisInstance: Redis | null = null;

/**
 * Returns the singleton Upstash Redis REST client.
 * Fails closed by throwing if required credentials are missing.
 */
export function getRedisClient(): Redis {
  if (!redisInstance) {
    const url = requireEnv("UPSTASH_REDIS_REST_URL");
    const token = requireEnv("UPSTASH_REDIS_REST_TOKEN");
    redisInstance = new Redis({ url, token });
  }
  return redisInstance;
}

function prefixKey(key: string): string {
  return key.startsWith(KEY_PREFIX) ? key : `${KEY_PREFIX}${key}`;
}

/**
 * Strict-typed Redis cache wrapper with automatic key namespacing and JSON handling.
 */
export const cache = {
  key(...parts: Array<string | number>): string {
    return parts.map((part) => String(part)).join(":");
  },

  async get<T>(key: string): Promise<T | null> {
    const redis = getRedisClient();
    const value = await redis.get<T>(prefixKey(key));
    return value ?? null;
  },

  async set<T>(
    key: string,
    value: T,
    ttlSeconds = DEFAULT_CACHE_TTL_SECONDS,
  ): Promise<void> {
    const redis = getRedisClient();
    await redis.set<T>(prefixKey(key), value, { ex: ttlSeconds });
  },

  async del(...keys: string[]): Promise<number> {
    if (keys.length === 0) return 0;
    const redis = getRedisClient();
    return redis.del(...keys.map(prefixKey));
  },

  async delByPrefix(prefix: string): Promise<number> {
    const redis = getRedisClient();
    const pattern = `${prefixKey(prefix)}*`;
    let cursor = "0";
    let deleted = 0;

    do {
      const [nextCursor, keys] = await redis.scan(cursor, {
        match: pattern,
        count: 100,
      });
      cursor = String(nextCursor);
      if (keys.length > 0) {
        deleted += await redis.del(...keys);
      }
    } while (cursor !== "0");

    return deleted;
  },

  async remember<T>(
    key: string,
    ttlSeconds: number,
    fetcher: () => Promise<T>,
  ): Promise<T> {
    const cached = await cache.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const fresh = await fetcher();
    await cache.set<T>(key, fresh, ttlSeconds);
    return fresh;
  },
};

/**
 * Invalidates public space catalog, slugs, and optionally a specific space detail cache.
 */
export async function invalidatePublicSpacesCache(slug?: string): Promise<void> {
  await Promise.all([
    cache.delByPrefix("spaces:list:"),
    cache.del("spaces:slugs"),
    slug ? cache.del(`spaces:detail:${slug}`) : cache.delByPrefix("spaces:detail:"),
  ]);
}

/**
 * Invalidates cached dashboard, venues, and spaces for a specific vendor.
 */
export async function invalidateVendorCache(vendorId: string): Promise<void> {
  await cache.del(
    `vendor:${vendorId}:dashboard`,
    `vendor:${vendorId}:venues`,
    `vendor:${vendorId}:spaces`,
  );
}

/**
 * Invalidates cached data across all vendors.
 */
export async function invalidateAllVendorCaches(): Promise<void> {
  await cache.delByPrefix("vendor:");
}
