import type {
  RingManifest,
  RingNavigationState,
  RingSite,
  UrlMatchMode,
} from "./types.js";
import { urlsMatch } from "./url.js";

export class NavigationService {
  constructor(
    private readonly ring: RingManifest,
    private readonly matchMode: UrlMatchMode = "origin-or-path",
  ) {}

  getActiveSites(): RingSite[] {
    return this.ring.sites.filter(
      (site) => site.status !== "paused" && site.status !== "archived",
    );
  }

  resolveCurrentSite(currentUrl: string): RingSite | null {
    return (
      this.getActiveSites().find((site) =>
        urlsMatch(site.url, currentUrl, this.matchMode),
      ) ?? null
    );
  }

  getPreviousSite(currentUrl: string): RingSite | null {
    const sites = this.getActiveSites();
    if (sites.length === 0) return null;
    const index = this.resolveIndex(currentUrl, sites);
    if (index < 0) return null;
    return sites[(index - 1 + sites.length) % sites.length] ?? null;
  }

  getNextSite(currentUrl: string): RingSite | null {
    const sites = this.getActiveSites();
    if (sites.length === 0) return null;
    const index = this.resolveIndex(currentUrl, sites);
    if (index < 0) return null;
    return sites[(index + 1) % sites.length] ?? null;
  }

  getRandomSite(currentUrl?: string): RingSite | null {
    const sites = this.getActiveSites();
    if (sites.length === 0) return null;

    const candidates =
      currentUrl && sites.length > 1
        ? sites.filter(
            (site) => !urlsMatch(site.url, currentUrl, this.matchMode),
          )
        : sites;

    if (candidates.length === 0) return sites[0] ?? null;
    return candidates[Math.floor(Math.random() * candidates.length)] ?? null;
  }

  getState(currentUrl: string): RingNavigationState {
    return {
      ring: this.ring,
      current: this.resolveCurrentSite(currentUrl),
      previous: this.getPreviousSite(currentUrl),
      next: this.getNextSite(currentUrl),
      random: this.getRandomSite(currentUrl),
    };
  }

  private resolveIndex(currentUrl: string, sites: RingSite[]): number {
    return sites.findIndex((site) =>
      urlsMatch(site.url, currentUrl, this.matchMode),
    );
  }
}
