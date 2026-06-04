import type { CachedRing, RingCache, RingManifest } from "../types.js";

export class MemoryRingCache implements RingCache {
  private readonly values = new Map<string, CachedRing>();

  async get(key: string): Promise<CachedRing | null> {
    const value = this.values.get(key);
    if (!value) return null;
    if (Date.now() > value.expiresAt) {
      this.values.delete(key);
      return null;
    }
    return value;
  }

  async set(
    key: string,
    value: RingManifest,
    ttlSeconds: number,
  ): Promise<void> {
    this.values.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async delete(key: string): Promise<void> {
    this.values.delete(key);
  }
}
