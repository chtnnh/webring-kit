import {
  BrowserLocalStorageRingCache,
  MemoryRingCache,
  RingRepository,
} from "@webring-kit/core";
import type { RingCache, RingSourceInput } from "@webring-kit/core";
import { createStyleElement } from "./styles.js";

export function getBooleanAttribute(el: HTMLElement, name: string): boolean {
  const value = el.getAttribute(name);
  return value !== null && value !== "false";
}

export function getCache(el: HTMLElement): RingCache {
  return el.getAttribute("cache") === "local"
    ? new BrowserLocalStorageRingCache()
    : new MemoryRingCache();
}

export function getCacheTtl(el: HTMLElement): number {
  const raw = el.getAttribute("cache-ttl");
  if (!raw) return 3600;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 3600;
}

export function getSourceInput(el: HTMLElement): RingSourceInput | null {
  const src = el.getAttribute("src");
  if (!src) return null;
  return { type: "json-url", url: src };
}

export function createRepository(el: HTMLElement): RingRepository {
  return new RingRepository({}, getCache(el));
}

export function getRenderRoot(el: HTMLElement): HTMLElement | ShadowRoot {
  if (
    getBooleanAttribute(el, "isolated") ||
    el.getAttribute("theme") === "isolated"
  ) {
    return el.shadowRoot ?? el.attachShadow({ mode: "open" });
  }
  return el;
}

export function replaceWithStyledContent(
  root: HTMLElement | ShadowRoot,
  nodes: Node[],
): void {
  root.replaceChildren(createStyleElement(), ...nodes);
}

export function text(value: string): Text {
  return document.createTextNode(value);
}

export function createSafeLink(
  label: string,
  href: string | undefined,
  target = "_self",
  parts: string[] = [],
): HTMLAnchorElement {
  const a = document.createElement("a");
  a.textContent = label;
  if (parts.length > 0) a.setAttribute("part", parts.join(" "));

  if (href) {
    a.href = href;
    a.target = target;
    if (target === "_blank") a.rel = "noopener noreferrer";
  } else {
    a.setAttribute("aria-disabled", "true");
  }

  return a;
}

export function renderMessage(
  root: HTMLElement | ShadowRoot,
  message: string,
  state: "loading" | "error",
): void {
  const span = document.createElement("span");
  span.textContent = message;
  span.setAttribute("part", state);
  span.setAttribute("data-webring-root", "");
  span.setAttribute("data-webring-state", state);
  replaceWithStyledContent(root, [span]);
}
