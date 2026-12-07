import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function expectReflow(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(
    await page.evaluate(() => document.documentElement.clientWidth),
  );
}

test("the practice sheet and specimen are reachable with a keyboard", async ({
  page,
  browserName,
}) => {
  // macOS WebKit's default Option-Tab cycle includes links as well as form controls.
  const nextLink =
    browserName === "webkit" && process.platform === "darwin"
      ? "Alt+Tab"
      : "Tab";
  await page.goto("/");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await page.keyboard.press(nextLink);
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press(nextLink);
  const read = page.getByRole("link", { name: "Read the practice sheet" });
  await expect(read).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#practice$/);
  await expect(
    page
      .getByRole("list", { name: "Four-bar chord progression" })
      .getByRole("listitem"),
  ).toHaveCount(4);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "Design system" })
    .click();
  await expect(page).toHaveTitle("Design system | Riff Union");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await page.getByRole("link", { name: "Open the practice study" }).click();
  await expect(page).toHaveURL(/\/#practice$/);
});

test("theme selection persists across reloads and responds to system changes", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const theme = page.getByRole("combobox", { name: "Theme" });
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "union-press");
  await expect(theme).toBeEnabled();
  // Native select type-ahead works across desktop and touch emulation.
  await theme.press("d");
  await expect(theme).toHaveValue("dark-performance");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark-performance");
  await expect(theme).toHaveValue("dark-performance");
  const second = await context.newPage();
  // Hold hydration so the storage event happens between bootstrap and subscription.
  const hydration = Promise.withResolvers<void>();
  await second.route("**/_next/static/**/*.js", async (route) => {
    await hydration.promise;
    await route.continue();
  });
  await second.goto("/design-system/", { waitUntil: "commit" });
  await expect(second.locator("html")).toHaveAttribute(
    "data-theme",
    "dark-performance",
  );
  await theme.selectOption("system");
  hydration.resolve();
  await expect(second.getByRole("combobox", { name: "Theme" })).toHaveValue(
    "system",
  );
  await expect(html).toHaveAttribute("data-theme", "dark-performance");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(html).toHaveAttribute("data-theme", "union-press");
  await expect(theme).toHaveValue("system");
});

test("a saved palette and readable practice sheet render before React loads", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("riff-union.theme", "dark-performance"),
  );
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme",
    "dark-performance",
  );
  await expect(
    page.getByRole("heading", { name: "After the rain" }),
  ).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Theme" })).toBeDisabled();
  await expect(page.getByRole("main")).toHaveCSS("color", "rgb(245, 240, 230)");
});

test("theme selection still works when the browser denies storage", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Storage blocked", "SecurityError");
      },
    }),
  );
  await page.goto("/");
  const theme = page.getByRole("combobox", { name: "Theme" });
  await theme.selectOption("dark-performance");
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme",
    "dark-performance",
  );
  await page.reload();
  await expect(theme).toHaveValue("union-press");
});

for (const route of ["/", "/design-system/"]) {
  test(`both palettes reflow and pass automated accessibility checks at ${route}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto(route);
    for (const theme of ["union-press", "dark-performance"]) {
      await page.getByRole("combobox", { name: "Theme" }).selectOption(theme);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expectReflow(page);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}
