import { GitHubContentsSourceAdapter } from "./adapters/github-contents-source.js";
import { InlineSourceAdapter } from "./adapters/inline-source.js";
import { JsonUrlSourceAdapter } from "./adapters/json-url-source.js";
import { MemoryRingCache } from "./cache/memory-cache.js";
import type {
  FetchOptions,
  RingCache,
  RingManifest,
  RingSourceAdapter,
  RingSourceInput,
} from "./types.js";
import { RingValidator } from "./validation.js";

export type RingRepositoryAdapters = {
  jsonUrl?: JsonUrlSourceAdapter;
  githubContents?: GitHubContentsSourceAdapter;
  inline?: InlineSourceAdapter;
};

export class RingRepository {
  private readonly jsonUrl: JsonUrlSourceAdapter;
  private readonly githubContents: GitHubContentsSourceAdapter;
  private readonly inline: InlineSourceAdapter;

  constructor(
    adapters: RingRepositoryAdapters = {},
    private readonly cache: RingCache = new MemoryRingCache(),
    private readonly validator = new RingValidator(),
    private readonly defaultTtlSeconds = 3600,
  ) {
    this.jsonUrl = adapters.jsonUrl ?? new JsonUrlSourceAdapter();
    this.githubContents =
      adapters.githubContents ?? new GitHubContentsSourceAdapter();
    this.inline = adapters.inline ?? new InlineSourceAdapter();
  }

  async getRing(
    input: RingSourceInput,
    options: FetchOptions = {},
  ): Promise<RingManifest> {
    const adapter = this.getAdapter(input);
    const key = adapter.cacheKey(input as never);
    const cached = await this.cache.get(key);

    if (cached) {
      return cached.value;
    }

    const ring = this.validator.validate(
      await adapter.fetchRing(input as never, options.signal),
    );
    await this.cache.set(
      key,
      ring,
      options.cacheTtlSeconds ?? this.defaultTtlSeconds,
    );
    return ring;
  }

  async refreshRing(
    input: RingSourceInput,
    options: FetchOptions = {},
  ): Promise<RingManifest> {
    const adapter = this.getAdapter(input);
    const key = adapter.cacheKey(input as never);
    await this.cache.delete(key);
    return this.getRing(input, options);
  }

  private getAdapter(input: RingSourceInput): RingSourceAdapter {
    switch (input.type) {
      case "json-url":
        return this.jsonUrl;
      case "github-contents":
        return this.githubContents;
      case "inline":
        return this.inline;
      default: {
        const exhaustive: never = input;
        throw new Error(
          `No source adapter found for ${(exhaustive as { type?: string }).type}`,
        );
      }
    }
  }
}
