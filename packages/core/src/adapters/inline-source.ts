import type { RingManifest, RingSourceAdapter } from "../types.js";

export class InlineSourceAdapter implements RingSourceAdapter<{
  type: "inline";
  manifest: RingManifest;
}> {
  cacheKey(input: { type: "inline"; manifest: RingManifest }): string {
    return `inline:${input.manifest.id}`;
  }

  async fetchRing(input: {
    type: "inline";
    manifest: RingManifest;
  }): Promise<RingManifest> {
    return input.manifest;
  }
}
