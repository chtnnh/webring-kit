import type { RingManifest, RingSourceAdapter } from "../types.js";

export class JsonUrlSourceAdapter implements RingSourceAdapter<{
  type: "json-url";
  url: string;
}> {
  cacheKey(input: { type: "json-url"; url: string }): string {
    return `json-url:${input.url}`;
  }

  async fetchRing(
    input: { type: "json-url"; url: string },
    signal?: AbortSignal,
  ): Promise<RingManifest> {
    const init: RequestInit = {
      headers: { Accept: "application/json" },
    };
    if (signal) init.signal = signal;

    const response = await fetch(input.url, init);

    if (!response.ok) {
      throw new Error(
        `Failed to fetch ring from ${input.url}: HTTP ${response.status}`,
      );
    }

    return response.json() as Promise<RingManifest>;
  }
}
