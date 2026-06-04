import { afterEach, describe, expect, test, vi } from "vitest";
import "./define.js";

async function waitForElementWork(): Promise<void> {
  await new Promise((resolve) => window.setTimeout(resolve, 25));
}

describe("webring-nav fallback behavior", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  test("restores author fallback content when fetch fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("Not found", { status: 404 })),
    );

    document.body.innerHTML = `
      <webring-nav src="/rings/missing.json" site="https://alice.example.com">
        <nav aria-label="Fallback Webring">
          <a href="https://fallback.example.com">Fallback webring link</a>
        </nav>
      </webring-nav>
    `;

    await waitForElementWork();

    const element = document.querySelector("webring-nav");

    expect(element?.dataset.webring).toBe("error");
    expect(element?.textContent).toContain("Fallback webring link");
    expect(element?.textContent).not.toContain("HTTP 404");
  });

  test("renders quiet unavailable message without fallback content", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("Not found", { status: 404 })),
    );

    document.body.innerHTML = `
      <webring-nav src="/rings/missing.json" site="https://alice.example.com"></webring-nav>
    `;

    await waitForElementWork();

    const element = document.querySelector("webring-nav");

    expect(element?.dataset.webring).toBe("error");
    expect(element?.textContent).toContain("Webring unavailable");
    expect(element?.textContent).not.toContain("HTTP 404");
  });

  test("shows detailed error only in debug fallback mode", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("Not found", { status: 404 })),
    );

    document.body.innerHTML = `
      <webring-nav
        src="/rings/missing.json"
        site="https://alice.example.com"
        fallback="debug">
      </webring-nav>
    `;

    await waitForElementWork();

    const element = document.querySelector("webring-nav");

    expect(element?.textContent).toContain("HTTP 404");
  });
});
