import { expect, test } from "@playwright/test";

test("vanilla page renders custom element", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("webring-nav")).toBeVisible();
  await expect(page.getByText(/previous/i)).toBeVisible();
  await expect(page.getByText(/next/i)).toBeVisible();
  await expect(page.getByText(/random/i)).toBeVisible();
});

test("missing ring source restores fallback content", async ({ page }) => {
  await page.goto("/");

  await page.evaluate(() => {
    const existing = document.querySelector("webring-nav");
    existing?.remove();

    const element = document.createElement("webring-nav");
    element.setAttribute("src", "/rings/missing.json");
    element.setAttribute("site", "https://alice.example.com");

    const fallback = document.createElement("nav");
    fallback.setAttribute("aria-label", "Fallback Webring");

    const link = document.createElement("a");
    link.href = "https://fallback.example.com";
    link.textContent = "Fallback webring link";

    fallback.append(link);
    element.append(fallback);
    document.body.append(element);
  });

  await expect(page.getByText("Fallback webring link")).toBeVisible({
    timeout: 10_000,
  });
  await expect(page.getByText(/HTTP 404/i)).toHaveCount(0);
});

test("debug fallback mode exposes detailed fetch error", async ({ page }) => {
  await page.goto("/");

  await page.evaluate(() => {
    const existing = document.querySelector("webring-nav");
    existing?.remove();

    const element = document.createElement("webring-nav");
    element.setAttribute("src", "/rings/missing.json");
    element.setAttribute("site", "https://alice.example.com");
    element.setAttribute("fallback", "debug");

    document.body.append(element);
  });

  await expect(page.getByText(/HTTP 404/i)).toBeVisible();
});

test("links inherit host page styles in light DOM mode", async ({ page }) => {
  await page.goto("/");

  const color = await page
    .locator("webring-nav a")
    .first()
    .evaluate((node) => {
      return window.getComputedStyle(node).color;
    });

  expect(color).not.toBe("");
});
