import { test, expect } from "@playwright/test";

test("read the sheet and visit the specimen by touch", async ({ page }) => {
  await page.goto("/");
  const width = page.viewportSize()!.width;
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
    "content",
    /viewport-fit=cover/,
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(width);
  for (const control of await page
    .locator("header a, header select, main a, footer a")
    .all()) {
    const bounds = await control.boundingBox();
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole("link", { name: "Read the practice sheet" }).tap();
  await expect(
    page.getByRole("heading", { name: "After the rain" }),
  ).toBeInViewport();
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "Design system" })
    .tap();
  await expect(
    page.getByRole("heading", { name: "Design system", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Theme" })
    .selectOption("dark-performance");
  await page.getByRole("link", { name: "Open the practice study" }).tap();
  await expect(
    page.getByRole("list", { name: "Four-bar chord progression" }),
  ).toBeInViewport();
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme",
    "dark-performance",
  );
});

test("the shell reflows in short landscape viewports with display cutouts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto("/");
  // Emulated devices do not expose physical cutouts. Exercise the same inset tokens with fixtures.
  await page.addStyleTag({
    content:
      ":root {--safe-left: 44px; --safe-right: 44px; --safe-top: 8px; --safe-bottom: 21px;}",
  });
  await page.evaluate(() => document.fonts.ready);
  const brand = page
    .getByRole("banner")
    .getByRole("link", { name: "Riff Union home" });
  const content = page.getByRole("list", {
    name: "Four-bar chord progression",
  });
  const footer = page.getByRole("contentinfo");
  for (const element of [
    brand,
    content,
    footer.getByRole("link", { name: "Design system" }),
  ]) {
    const rect = await element.boundingBox();
    expect(rect?.x).toBeGreaterThanOrEqual(44);
    expect(rect && rect.x + rect.width).toBeLessThanOrEqual(740 - 44);
  }
  await expect(footer).toHaveCSS("padding-bottom", "21px");
  for (const height of [320, 420]) {
    await page.setViewportSize({ width: 740, height });
    await expect(page.locator("body")).toHaveCSS("min-height", height + "px");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(740);
  }
});
