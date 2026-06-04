import { describe, expect, test } from "vitest";
import { NavigationService, RingValidator, normalizeUrl } from "./index.js";

const baseRing = {
  version: 1,
  id: "test-ring",
  name: "Test Ring",
  sites: [
    {
      id: "alice",
      title: "Alice",
      url: "https://alice.example.com",
    },
    {
      id: "bob",
      title: "Bob",
      url: "https://bob.example.com/",
    },
    {
      id: "carol",
      title: "Carol",
      url: "https://carol.example.com",
      status: "archived",
    },
  ],
};

describe("release readiness: core", () => {
  test("normalizes equivalent trailing-slash URLs", () => {
    expect(normalizeUrl("https://bob.example.com")).toBe(
      normalizeUrl("https://bob.example.com/"),
    );
  });

  test("validates a minimal manifest", () => {
    const validator = new RingValidator();
    const ring = validator.validate(baseRing);

    expect(ring.id).toBe("test-ring");
    expect(ring.sites).toHaveLength(3);
  });

  test("rejects duplicate site ids", () => {
    const validator = new RingValidator();

    expect(() =>
      validator.validate({
        ...baseRing,
        sites: [
          baseRing.sites[0],
          {
            id: "alice",
            title: "Duplicate Alice",
            url: "https://duplicate.example.com",
          },
        ],
      }),
    ).toThrow(/duplicate/i);
  });

  test("rejects non-http URLs", () => {
    const validator = new RingValidator();

    expect(() =>
      validator.validate({
        ...baseRing,
        sites: [
          {
            id: "bad",
            title: "Bad",
            url: "javascript:alert(1)",
          },
        ],
      }),
    ).toThrow(/url|protocol|http/i);
  });

  test("wraps next and previous across active sites", () => {
    const nav = new NavigationService(baseRing as any);

    expect(nav.getPreviousSite("https://alice.example.com")?.id).toBe("bob");
    expect(nav.getNextSite("https://bob.example.com")?.id).toBe("alice");
  });

  test("does not select archived site as next active neighbor", () => {
    const nav = new NavigationService(baseRing as any);

    expect(nav.getNextSite("https://bob.example.com")?.id).toBe("alice");
  });
});
