import {
  createRepository,
  createSafeLink,
  getCacheTtl,
  getRenderRoot,
  getSourceInput,
  renderMessage,
  replaceWithStyledContent,
} from "./dom.js";

export class WebringListElement extends HTMLElement {
  static observedAttributes = [
    "src",
    "theme",
    "cache",
    "cache-ttl",
    "label",
    "target",
  ];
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
    renderMessage(root, "Loading webring…", "loading");

    try {
      const ring = await createRepository(this).getRing(source, {
        signal: this.abortController.signal,
        cacheTtlSeconds: getCacheTtl(this),
      });

      const section = document.createElement("section");
      section.setAttribute("data-webring-root", "");
      section.setAttribute("part", "root");
      section.setAttribute(
        "aria-label",
        this.getAttribute("label") || `${ring.name} sites`,
      );

      const heading = document.createElement("h2");
      heading.textContent = ring.name;
      heading.setAttribute("part", "heading");

      const list = document.createElement("ul");
      list.setAttribute("part", "list");
      const target = this.getAttribute("target") || "_self";

      for (const site of ring.sites.filter(
        (item) => item.status !== "archived",
      )) {
        const item = document.createElement("li");
        item.setAttribute("part", "site");
        const link = createSafeLink(site.title, site.url, target, [
          "link",
          "site-link",
        ]);
        item.append(link);
        if (site.description) {
          const description = document.createElement("div");
          description.className = "webring-site-description";
          description.setAttribute("part", "description");
          description.textContent = site.description;
          item.append(description);
        }
        list.append(item);
      }

      section.append(heading, list);
      replaceWithStyledContent(root, [section]);
      this.dispatchEvent(new CustomEvent("webring:load", { detail: { ring } }));
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      renderMessage(
        root,
        error instanceof Error ? error.message : "Webring unavailable",
        "error",
      );
      this.dispatchEvent(
        new CustomEvent("webring:error", { detail: { error } }),
      );
    }
  }
}
