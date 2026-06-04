import { WebringBadgeElement } from "./webring-badge.js";
import { WebringListElement } from "./webring-list.js";
import { WebringNavElement } from "./webring-nav.js";

export function defineWebringElements(): void {
  if (typeof customElements === "undefined") {
    return;
  }

  if (!customElements.get("webring-nav")) {
    customElements.define("webring-nav", WebringNavElement);
  }

  if (!customElements.get("webring-list")) {
    customElements.define("webring-list", WebringListElement);
  }

  if (!customElements.get("webring-badge")) {
    customElements.define("webring-badge", WebringBadgeElement);
  }
}

defineWebringElements();

export { WebringBadgeElement, WebringListElement, WebringNavElement };
