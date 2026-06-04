import type { RingManifest, RingSourceAdapter } from "../types.js";

type GitHubContentsResponse = {
  type: string;
  encoding?: string;
  content?: string;
};

function decodeBase64(value: string): string {
  const cleaned = value.replace(/\n/g, "");
  if (typeof atob === "function") return atob(cleaned);

  const maybeBuffer = (
    globalThis as unknown as {
      Buffer?: {
        from(
          value: string,
          encoding: "base64",
        ): { toString(encoding: "utf8"): string };
      };
    }
  ).Buffer;
  if (maybeBuffer) return maybeBuffer.from(cleaned, "base64").toString("utf8");

  throw new Error("No base64 decoder is available in this runtime");
}

export class GitHubContentsSourceAdapter implements RingSourceAdapter<{
  type: "github-contents";
  owner: string;
  repo: string;
  path: string;
  ref?: string;
}> {
  cacheKey(input: {
    type: "github-contents";
    owner: string;
    repo: string;
    path: string;
    ref?: string;
  }): string {
    return `github:${input.owner}/${input.repo}/${input.path}@${input.ref ?? "HEAD"}`;
  }

  async fetchRing(
    input: {
      type: "github-contents";
      owner: string;
      repo: string;
      path: string;
      ref?: string;
    },
    signal?: AbortSignal,
  ): Promise<RingManifest> {
    const url = new URL(
      `https://api.github.com/repos/${input.owner}/${input.repo}/contents/${input.path}`,
    );
    if (input.ref) url.searchParams.set("ref", input.ref);

    const init: RequestInit = {
      headers: {
        Accept: "application/vnd.github+json",
      },
    };
    if (signal) init.signal = signal;

    const response = await fetch(url, init);

    if (!response.ok) {
      throw new Error(
        `Failed to fetch GitHub contents: HTTP ${response.status}`,
      );
    }

    const payload = (await response.json()) as GitHubContentsResponse;
    if (
      payload.type !== "file" ||
      payload.encoding !== "base64" ||
      !payload.content
    ) {
      throw new Error("GitHub contents response did not contain a base64 file");
    }

    return JSON.parse(decodeBase64(payload.content)) as RingManifest;
  }
}
