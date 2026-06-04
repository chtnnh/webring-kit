export type SiteStatus = "active" | "paused" | "archived";

export type Maintainer = {
  name: string;
  url?: string;
  email?: string;
};

export type RingSiteOwner = {
  name?: string;
  url?: string;
};

export type RingSite = {
  id: string;
  title: string;
  url: string;
  description?: string;
  feed?: string;
  avatar?: string;
  tags?: string[];
  status?: SiteStatus;
  owner?: RingSiteOwner;
};

export type RingManifest = {
  $schema?: string;
  version: 1;
  id: string;
  name: string;
  description?: string;
  homepage?: string;
  maintainers?: Maintainer[];
  sites: RingSite[];
};

export type UrlMatchMode = "exact" | "origin" | "origin-or-path";

export type RingNavigationState = {
  ring: RingManifest;
  current: RingSite | null;
  previous: RingSite | null;
  next: RingSite | null;
  random: RingSite | null;
};

export type FetchOptions = {
  signal?: AbortSignal;
  cacheTtlSeconds?: number;
};

export type RingSourceInput =
  | { type: "json-url"; url: string }
  | { type: "github-contents"; owner: string; repo: string; path: string; ref?: string }
  | { type: "inline"; manifest: RingManifest };

export interface RingSourceAdapter<TInput extends RingSourceInput = RingSourceInput> {
  cacheKey(input: TInput): string;
  fetchRing(input: TInput, signal?: AbortSignal): Promise<RingManifest>;
}

export type CachedRing = {
  value: RingManifest;
  expiresAt: number;
};

export interface RingCache {
  get(key: string): Promise<CachedRing | null>;
  set(key: string, value: RingManifest, ttlSeconds: number): Promise<void>;
  delete(key: string): Promise<void>;
}
