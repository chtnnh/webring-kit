import type { CachedRing, RingCache, RingManifest } from "../types.js";

export class BrowserLocalStorageRingCache implements RingCache {
  constructor(private readonly prefix = "webring-kit") {}

  async get(key: string): Promise<CachedRing | null> {
    if (typeof localStorage === "undefined") return null;

    const raw = localStorage.getItem(this.key(key));
    if (!raw) return null;

    try {
      const value = JSON.parse(raw) as CachedRing;
      if (Date.now() > value.expiresAt) {
        localStorage.removeItem(this.key(key));
        return null;
      }
      return value;
    } catch {
      localStorage.removeItem(this.key(key));
      return null;
    }
  }

  async set(
    key: string,
    value: RingManifest,
    ttlSeconds: number,
  ): Promise<void> {
    if (typeof localStorage === "undefined") return;

    localStorage.setItem(
      this.key(key),
      JSON.stringify({ value, expiresAt: Date.now() + ttlSeconds * 1000 }),
    );
  }

  async delete(key: string): Promise<void> {
    if (typeof localStorage === "undefined") return;
    localStorage.removeItem(this.key(key));
  }

  private key(key: string): string {
    return `${this.prefix}:${key}`;
  }
}
