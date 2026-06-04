import {
  createRepository,
  createSafeLink,
  getCacheTtl,
  getRenderRoot,
  getSourceInput,
  renderMessage,
  replaceWithStyledContent,
} from "./dom.js";

export class WebringBadgeElement extends HTMLElement {
  static observedAttributes = ["src", "theme", "cache", "cache-ttl", "target"];
  private abortController?: AbortController;

  connectedCallback(): void {
    void this.refresh();
  }

  disconnectedCallback(): void {
    this.abortController?.abort();
  }

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue !== newValue && this.isConnected) void this.refresh();
  }

  async refresh(): Promise<void> {
    const root = getRenderRoot(this);
    const source = getSourceInput(this);
    if (!source) return renderMessage(root, "Missing src attribute", "error");

    this.abortController?.abort();
    this.abortController = new AbortController();
    renderMessage(root, "Loading…", "loading");

    try {
      const ring = await createRepository(this).getRing(source, {
        signal: this.abortController.signal,
        cacheTtlSeconds: getCacheTtl(this),
      });
      const link = createSafeLink(
        `↔ ${ring.name}`,
        ring.homepage,
        this.getAttribute("target") || "_self",
        ["link", "badge"],
      );
      const badge = document.createElement("span");
      badge.className = "webring-badge";
      badge.setAttribute("data-webring-root", "");
      badge.setAttribute("part", "root");
      badge.append(link);
      replaceWithStyledContent(root, [badge]);
      this.dispatchEvent(new CustomEvent("webring:load", { detail: { ring } }));
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      renderMessage(root, "Webring unavailable", "error");
      this.dispatchEvent(
        new CustomEvent("webring:error", { detail: { error } }),
      );
    }
  }
}
