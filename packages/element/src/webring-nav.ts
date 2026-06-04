import { NavigationService } from "@webring-kit/core";
import type { RingNavigationState, UrlMatchMode } from "@webring-kit/core";
import {
  createRepository,
  createSafeLink,
  getCacheTtl,
  getRenderRoot,
  getSourceInput,
  renderMessage,
  replaceWithStyledContent,
  text,
} from "./dom.js";

export class WebringNavElement extends HTMLElement {
  static observedAttributes = [
    "src",
    "site",
    "layout",
    "theme",
    "target",
    "random",
    "cache",
    "cache-ttl",
    "label",
    "match",
  ];

  private abortController?: AbortController;
  private fallbackNodes: Node[] = [];
  private fallbackTemplate: HTMLTemplateElement | null = null;
  private didStart = false;
  private startTimer: number | undefined;

  connectedCallback() {
    if (this.fallbackNodes.length === 0 && this.childNodes.length > 0) {
      this.fallbackNodes = Array.from(this.childNodes).map((node) =>
        node.cloneNode(true),
      );
    }

    this.dataset.webring = "loading";
    this.startAfterChildrenAreAvailable();
  }

  disconnectedCallback(): void {
    if (this.startTimer !== undefined) {
      window.clearTimeout(this.startTimer);
      this.startTimer = undefined;
    }

    this.abortController?.abort();
  }

  attributeChangedCallback(
    _name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue === newValue) {
      return;
    }

    if (this.isConnected && this.didStart) {
      void this.refresh();
    }
  }

  private startAfterChildrenAreAvailable(): void {
    if (this.didStart) {
      return;
    }

    this.didStart = true;

    this.startTimer = window.setTimeout(() => {
      if (!this.isConnected) {
        return;
      }

      this.captureFallbackContent();
      this.dataset.webring = "loading";
      void this.refresh();
    }, 0);
  }

  private captureFallbackContent(): void {
    if (this.fallbackTemplate) {
      return;
    }

    const nodes = Array.from(this.childNodes);
    const hasMeaningfulFallback = nodes.some((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        return true;
      }

      return Boolean(node.textContent?.trim());
    });

    if (!hasMeaningfulFallback) {
      return;
    }

    const template = document.createElement("template");

    for (const node of nodes) {
      template.content.append(node.cloneNode(true));
    }

    this.fallbackTemplate = template;
  }

  private restoreFallbackContent(): boolean {
    if (!this.fallbackTemplate) {
      return false;
    }

    this.replaceChildren(
      ...Array.from(this.fallbackTemplate.content.childNodes).map((node) =>
        node.cloneNode(true),
      ),
    );

    return true;
  }

  private dispatchNavigation(
    direction: "previous" | "home" | "next" | "random",
    url: string | undefined,
  ): () => void {
    return () => {
      this.dispatchEvent(
        new CustomEvent("webring:navigate", {
          bubbles: true,
          composed: true,
          detail: {
            direction,
            url,
          },
        }),
      );
    };
  }

  async refresh(): Promise<void> {
    const root = getRenderRoot(this);
    const source = getSourceInput(this);

    if (!source) {
      this.renderError(new Error("Missing src attribute"));
      return;
    }

    this.abortController?.abort();
    this.abortController = new AbortController();
    renderMessage(root, "Loading webring…", "loading");
    this.dispatchEvent(new CustomEvent("webring:load-start"));

    try {
      const repository = createRepository(this);
      const ring = await repository.getRing(source, {
        signal: this.abortController.signal,
        cacheTtlSeconds: getCacheTtl(this),
      });
      const currentUrl =
        this.getAttribute("site") ||
        globalThis.location?.href ||
        ring.homepage ||
        ring.sites[0]?.url ||
        "https://example.com";
      const mode = (this.getAttribute("match") ||
        "origin-or-path") as UrlMatchMode;
      const state = new NavigationService(ring, mode).getState(currentUrl);

      this.renderNav(state);
      this.dataset.webringState = "ready";
      this.dispatchEvent(
        new CustomEvent("webring:load", { detail: { ring, state } }),
      );
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      this.renderError(error);
      this.dispatchEvent(
        new CustomEvent("webring:error", { detail: { error } }),
      );
    }
  }

  getCurrentSite() {
    return null;
  }

  private renderNav(state: RingNavigationState): void {
    const root = getRenderRoot(this);
    const target = this.getAttribute("target") || "_self";
    const layout = this.getAttribute("layout") || "nav";
    this.setAttribute("data-layout", layout);

    const nav = document.createElement("nav");
    nav.className = "webring-nav";
    nav.setAttribute("data-webring-root", "");
    nav.setAttribute("part", "root");
    nav.setAttribute(
      "aria-label",
      this.getAttribute("label") || state.ring.name,
    );

    const previous = createSafeLink("← Previous", state.previous?.url, target, [
      "link",
      "previous",
    ]);
    const home = createSafeLink(state.ring.name, state.ring.homepage, target, [
      "home",
    ]);
    const next = createSafeLink("Next →", state.next?.url, target, [
      "link",
      "next",
    ]);

    previous.addEventListener("click", () =>
      this.dispatchNavigation("previous", state.previous?.url),
    );
    home.addEventListener("click", () =>
      this.dispatchNavigation("home", state.ring.homepage),
    );
    next.addEventListener("click", () =>
      this.dispatchNavigation("next", state.next?.url),
    );

    nav.append(previous, text(" "), home, text(" "), next);

    if (this.hasAttribute("random") && state.random) {
      const random = createSafeLink("Random", state.random.url, target, [
        "link",
        "random",
      ]);
      random.addEventListener("click", () =>
        this.dispatchNavigation("random", state.random?.url),
      );
      nav.append(text(" "), random);
    }

    replaceWithStyledContent(root, [nav]);
  }

  private renderError(error: unknown): void {
    const fallback = this.getAttribute("fallback") || "content";

    this.dataset.webring = "error";

    if (fallback === "hide") {
      this.replaceChildren();
      return;
    }

    if (fallback === "content" && this.restoreFallbackContent()) {
      return;
    }

    const message = document.createElement("p");
    message.className = "webring__error";
    message.setAttribute("part", "error");
    message.setAttribute("role", "status");

    if (fallback === "debug") {
      message.textContent =
        error instanceof Error ? error.message : "Webring unavailable";
    } else {
      message.textContent = "Webring unavailable";
    }

    this.replaceChildren(message);
  }
}
