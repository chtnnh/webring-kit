import { describe, expect, it } from "vitest";
import "./define.js";

describe("webring-nav", () => {
  it("defines the custom element", () => {
    expect(customElements.get("webring-nav")).toBeTruthy();
  });
});
