import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const reader = "/songs/after-the-rain/";
const darkMode = { name: "Dark mode", exact: true };

test("search by artist and title, combine language filters and open a result by keyboard", async ({
  page,
  browserName,
}) => {
  await page.goto("/");
  const tab =
    browserName === "webkit" && process.platform === "darwin"
      ? "Alt+Tab"
      : "Tab";
  await page.keyboard.press(tab);
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const search = page.getByRole("searchbox");
  await search.fill("Riff Union");
  const songs = page.getByRole("list", { name: "Songs" });
  await expect(songs.getByRole("link")).toHaveCount(3);
  await page.getByRole("button", { name: "Malayalam", exact: true }).click();
  await expect(songs.getByRole("link")).toHaveCount(1);
  for (const query of ["കടൽക്കാറ്റ്", "Kadal Kaattu"]) {
    await search.fill(query);
    await expect(songs.getByRole("link")).toHaveAttribute(
      "href",
      "/songs/kadalkkaattu/",
    );
  }
  await search.fill("porch");
  await expect(page.getByRole("link", { name: /Porch Light/i })).toHaveCount(0);
  await page
    .getByRole("button", { name: "All languages", exact: true })
    .click();
  const result = page.getByRole("link", { name: /Porch Light/i });
  await result.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/songs\/porch-light\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Porch Light/i,
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("appearance follows stored system preference, toggles and survives delayed hydration in a second tab", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("riff-union.theme", "system"));
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  const button = page.getByRole("button", darkMode);
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(button).toHaveAttribute("aria-pressed", "false");
  const second = await context.newPage();
  await second.emulateMedia({ colorScheme: "light" });
  const hydration = Promise.withResolvers<void>();
  await second.route("**/_next/static/**/*.js", async (route) => {
    await hydration.promise;
    await route.continue();
  });
  await second.goto(reader, { waitUntil: "commit" });
  await expect(second.locator("html")).toHaveAttribute(
    "data-theme",
    "union-press",
  );
  await button.press("Space");
  hydration.resolve();
  await expect(second.getByRole("button", darkMode)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.reload();
  await expect(button).toHaveAttribute("aria-pressed", "true");
});
test("saved theme and song content appear before hydration", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("riff-union.theme", "dark-performance"),
  );
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto(reader);
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme",
    "dark-performance",
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /After the Rain/i,
  );
  await expect(page.getByRole("main")).toHaveCSS("color", "rgb(245, 240, 230)");
});
test("appearance works when storage is blocked", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    }),
  );
  await page.goto("/");
  const button = page.getByRole("button", darkMode);
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(button).toHaveAttribute("aria-pressed", "false");
});
test("transpose, inspect a fingering, autoscroll and return from performance mode", async ({
  page,
}) => {
  await page.goto(reader);
  const key = page.getByLabel("Current key");
  const initial = await key.innerText();
  await page.getByRole("button", { name: "Transpose up a semitone" }).click();
  await expect(key).toHaveText("Ab");
  await expect(
    page
      .getByRole("button", { name: "Show Abmaj7 guitar chord", exact: true })
      .first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Transpose down a semitone" }).click();
  await expect(key).toHaveText(initial);
  const chord = page
    .getByRole("button", { name: /Show .+ guitar chord/i })
    .first();
  await chord.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading")).toHaveText("Gmaj7");
  const diagram = dialog.locator("svg").filter({ has: page.locator("line") });
  await expect(diagram).toBeVisible();
  const status = dialog.getByRole("status");
  await expect(status).toContainText("Shape 1");
  const firstShape = await status.textContent();
  await dialog.getByRole("button", { name: "Next shape" }).click();
  await expect(status).toContainText("Shape 2");
  const chart = (await diagram.boundingBox())!;
  for (const name of ["Previous shape", "Next shape"]) {
    const control = dialog.getByRole("button", { name });
    const icon = (await control.locator("svg").boundingBox())!;
    const target = (await control.boundingBox())!;
    expect(target.width).toBeGreaterThanOrEqual(44);
    expect(target.height).toBeGreaterThanOrEqual(44);
    expect(
      Math.abs(icon.y + icon.height / 2 - (chart.y + chart.height / 2)),
    ).toBeLessThan(1);
    if (name === "Previous shape")
      expect(icon.x + icon.width).toBeLessThan(chart.x);
    else expect(icon.x).toBeGreaterThan(chart.x + chart.width);
  }
  await dialog.getByRole("button", { name: "Play chord" }).click();
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Previous shape" }).click();
  await expect(status).toHaveText(firstShape!);
  await dialog.getByRole("button", { name: "Close chord diagram" }).click();
  await expect(dialog).toHaveCount(0);
  await chord.click();
  await page.mouse.click(2, 2);
  await expect(dialog).toHaveCount(0);
  await chord.click();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await page
    .getByRole("button", { name: "Performance mode", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Exit performance mode", exact: true })
    .click();
  // A short arrangement can fit entirely on a tall tablet. Verify that
  // autoscroll stops there, then exercise movement in a shorter viewport.
  const sheetFits = await page
    .locator("section[aria-labelledby='sheet-title']")
    .evaluate(
      (element) => element.getBoundingClientRect().bottom <= window.innerHeight,
    );
  if (sheetFits) {
    await page.getByRole("button", { name: "Start autoscroll" }).click();
    await expect(
      page.getByRole("button", { name: "Start autoscroll" }),
    ).toBeVisible();
    const width = await page.evaluate(() => window.innerWidth);
    await page.setViewportSize({ width, height: 480 });
  }
  await page.getByRole("button", { name: "Start autoscroll" }).click();
  const before = await page.evaluate(() => window.scrollY);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(before);
  await page.getByRole("button", { name: "Stop autoscroll" }).click();
  await expect(
    page.getByRole("button", { name: "Start autoscroll" }),
  ).toBeVisible();
});
const malayalamReader = "/songs/kadalkkaattu/";
for (const route of ["/", reader, malayalamReader]) {
  test(
    "both themes reflow and pass accessibility checks at " + route,
    async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.goto(route);
      for (const mode of ["union-press", "dark-performance"]) {
        if (mode === "dark-performance")
          await page.getByRole("button", darkMode).click();
        await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
        await page.evaluate(() => document.fonts.ready);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(
          await page.evaluate(() => document.documentElement.clientWidth),
        );
        if (route === malayalamReader) {
          await expect(page.getByRole("heading", { level: 1 })).toHaveAttribute(
            "lang",
            "ml",
          );
          await expect(
            page.getByText("ഉപ്പുകാറ്റിൽ", { exact: true }),
          ).toBeVisible();
          expect(
            await page.evaluate(() =>
              [...document.fonts].some(
                (face) =>
                  face.family.includes("Noto Sans Malayalam") &&
                  face.status === "loaded",
              ),
            ),
          ).toBe(true);
        }
        const result = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(result.violations).toEqual([]);
      }
      expect(errors).toEqual([]);
    },
  );
}

test("chord controls adapt feedback to pointer and motion preferences", async ({
  page,
}) => {
  await page.goto(reader);
  const chord = page
    .getByRole("button", { name: /Show .+ guitar chord/i })
    .first();
  const dialog = page.getByRole("dialog");
  const close = dialog.getByRole("button", { name: "Close chord diagram" });
  const supportsHover = await page.evaluate(
    () => matchMedia("(hover: hover)").matches,
  );
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await chord.focus();
    await chord.press("Enter");
    await expect(dialog).toHaveCSS("opacity", "1");
    if (supportsHover) {
      await page.mouse.move(0, 0);
      await expect(close).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await close.hover();
      await expect(close).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    }
    const fading = await close.evaluate((button) => {
      const modal = button.closest("dialog")!;
      (button as HTMLButtonElement).click();
      return modal
        .getAnimations()
        .some((effect) => effect.playState === "running");
    });
    expect(fading).toBe(reducedMotion === "no-preference");
    await expect(dialog).toHaveCount(0);
    await expect(chord).toBeFocused();
  }
});

test("hover preview follows its chord and stays open when pinned", async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== "desktop",
    "Requires a hover-capable pointer",
  );
  await page.goto(reader);
  const cue = page
    .getByRole("button", { name: /Show .+ guitar chord/ })
    .first();
  const panel = page.getByRole("dialog");
  await cue.hover();
  await expect(panel).toBeVisible();
  const above = (await panel.boundingBox())!;
  const trigger = (await cue.boundingBox())!;
  expect(above.y + above.height).toBeCloseTo(trigger.y - 4, 0);
  await panel.hover();
  await page.waitForTimeout(300);
  await expect(panel).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(panel).toHaveCount(0);
  await cue.hover();
  await expect(panel).toBeVisible();
  await cue.click();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(350);
  await expect(panel).toBeVisible();
  await page.setViewportSize({ width: 1100, height: 500 });
  await cue.evaluate((el) =>
    window.scrollBy(0, el.getBoundingClientRect().top - 80),
  );
  // Scroll and resize observers position the panel on a subsequent browser frame.
  await expect
    .poll(async () => {
      const below = (await panel.boundingBox())!;
      const moved = (await cue.boundingBox())!;
      return below.y - moved.y - moved.height;
    })
    .toBeCloseTo(4, 0);
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
});

test("primary navigation links the product sections", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary" });
  for (const name of ["Academy", "Pro", "Songs"]) {
    const link = nav.getByRole("link", { name, exact: true });
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "page");
    if (name !== "Songs")
      await expect(
        page.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
