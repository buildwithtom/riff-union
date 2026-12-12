import { test, expect } from "@playwright/test";

test("open an arrangement and inspect a chord by touch", async ({ page }) => {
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
    .locator("header a, header button, main a, main button")
    .all()) {
    const bounds = await control.boundingBox();
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole("link", { name: /After the Rain/i }).tap();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /After the Rain/i,
  );
  await page
    .getByRole("button", { name: /Show .+ guitar chord/i })
    .first()
    .tap();
  await expect(page.getByRole("dialog")).toBeVisible();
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
    name: "Songs",
  });

  for (const element of [
    brand,
    content,
    page.getByRole("button", { name: "Dark mode", exact: true }),
  ]) {
    const rect = await element.boundingBox();
    expect(rect?.x).toBeGreaterThanOrEqual(44);
    expect(rect && rect.x + rect.width).toBeLessThanOrEqual(740 - 44);
  }
  await expect(page.getByRole("banner")).toHaveCSS("padding-top", "8px");
  for (const height of [320, 420]) {
    await page.setViewportSize({ width: 740, height });
    await expect(page.locator("body")).toHaveCSS("min-height", height + "px");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(740);
  }
});
