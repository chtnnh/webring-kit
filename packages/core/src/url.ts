import type { UrlMatchMode } from "./types.js";

export function parseHttpUrl(value: string, base?: string): URL {
  const url = new URL(value, base);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`Unsupported URL protocol: ${url.protocol}`);
  }
  return url;
}

export function normalizeUrl(
  value: string,
  mode: UrlMatchMode = "origin-or-path",
): string {
  const url = parseHttpUrl(value);
  url.hash = "";

  if (mode === "origin") {
    return url.origin.toLowerCase();
  }

  url.hostname = url.hostname.toLowerCase();

  if (
    (url.protocol === "https:" && url.port === "443") ||
    (url.protocol === "http:" && url.port === "80")
  ) {
    url.port = "";
  }

  if (mode === "origin-or-path") {
    url.search = "";
  }

  const normalized = url.toString();
  return normalized.endsWith("/") ? normalized.slice(0, -1) : normalized;
}

export function urlsMatch(
  left: string,
  right: string,
  mode: UrlMatchMode = "origin-or-path",
): boolean {
  try {
    if (normalizeUrl(left, mode) === normalizeUrl(right, mode)) {
      return true;
    }

    if (mode === "origin-or-path") {
      return normalizeUrl(left, "origin") === normalizeUrl(right, "origin");
    }

    return false;
  } catch {
    return false;
  }
}

export function safeHref(value: string): string {
  return parseHttpUrl(value).toString();
}
