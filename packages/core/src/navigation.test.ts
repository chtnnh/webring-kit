import { describe, expect, it } from "vitest";
import { NavigationService } from "./navigation.js";
import type { RingManifest } from "./types.js";

const ring: RingManifest = {
  version: 1,
  id: "test-ring",
  name: "Test Ring",
  sites: [
    { id: "alice", title: "Alice", url: "https://alice.example.com" },
    { id: "bob", title: "Bob", url: "https://bob.example.com" },
    {
      id: "cara",
      title: "Cara",
      url: "https://cara.example.com",
      status: "paused",
    },
  ],
};

describe("NavigationService", () => {
  it("wraps previous and next around active sites", () => {
    const service = new NavigationService(ring);
    expect(service.getPreviousSite("https://alice.example.com")?.id).toBe(
      "bob",
    );
    expect(service.getNextSite("https://alice.example.com")?.id).toBe("bob");
  });

  it("ignores paused sites", () => {
    const service = new NavigationService(ring);
    expect(service.getActiveSites().map((site) => site.id)).toEqual([
      "alice",
      "bob",
    ]);
  });
});
