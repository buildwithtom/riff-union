// Run against a disposable, migrated local project with a verified administrator.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { chromium, webkit, devices, expect } from "@playwright/test";
const site = new URL(process.env.RIFF_TEST_SITE || "http://127.0.0.1:54820")
  .origin;
assert.ok(["localhost", "127.0.0.1"].includes(new URL(site).hostname));
const email = process.env.RIFF_TEST_ADMIN_EMAIL,
  password = process.env.RIFF_TEST_ADMIN_PASSWORD;
assert.ok(email && password, "Set disposable administrator credentials.");
const phone = process.env.RIFF_TEST_DEVICE === "iphone";
const browser = await (phone ? webkit : chromium).launch();
let p;
try {
  p = await browser.newPage(
    phone ? devices["iPhone 15"] : { viewport: { width: 1440, height: 930 } },
  );
  p.setDefaultTimeout(10000);
  await p.goto(site + "/studio/");
  await p.getByRole("link", { name: "Log in to Song Studio" }).click();
  await p.getByLabel("Email", { exact: true }).fill(email);
  await p.getByLabel("Password", { exact: true }).fill(password);
  await p.getByRole("button", { name: "Log in", exact: true }).click();
  await p.getByRole("link", { name: "Open Song Studio" }).click();
  await p.waitForURL(site + "/studio/");
  const dashboard = p.url();
  const id = randomUUID().slice(0, 8),
    slug = "evening-sky-" + id;
  await p.getByRole("link", { name: "Create song" }).click();
  await p.getByLabel("Public URL slug").fill(slug);
  await p.getByLabel("Song title").fill("Evening Sky");
  await p.getByLabel("Artist", { exact: true }).fill("Riff Union");
  await p
    .getByRole("textbox", { name: /^Lyrics/ })
    .fill("Underneath the evening sky");
  await p
    .getByRole("textbox", { name: /^Lyrics/ })
    .evaluate((el) => el.setSelectionRange(0, 0));
  await p.getByRole("button", { name: "Place chord" }).click();
  await p.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(
    p.getByRole("button", { name: /Remove G from line/ }),
  ).toHaveCount(0);
  await p.getByRole("button", { name: "Redo", exact: true }).click();
  await expect(
    p.getByRole("button", { name: /Remove G from line/ }),
  ).toBeVisible();
  if (phone) {
    await p.getByRole("button", { name: "Preview arrangement" }).click();
    await expect(
      p.getByRole("button", { name: "Show G guitar chord" }),
    ).toBeVisible();
    await p.getByRole("button", { name: "Edit arrangement" }).click();
  }
  await p.getByRole("button", { name: "Import / export ChordPro" }).click();
  const source = p.getByLabel("ChordPro source");
  assert.ok((await source.inputValue()).includes("[G]Underneath"));
  await source.fill(
    (await source.inputValue()).replace("evening sky", "evening [D]sky"),
  );
  await p.getByRole("button", { name: "Apply import" }).click();
  await p.getByRole("combobox", { name: /^status/i }).selectOption("Original");
  await p
    .getByLabel("source", { exact: true })
    .fill("Original test arrangement");
  await p.getByLabel("holder", { exact: true }).fill("Riff Union");
  await p.getByLabel("Private licence reference").fill("Local test only");
  await p.getByRole("button", { name: "Save draft" }).click();
  await expect(p.getByText(/Draft saved · revision/)).toBeVisible();
  const originalRevision = (
    await p.getByText(/Draft saved · revision/).innerText()
  ).match(/\d+$/)[0];
  const editor = p.url();
  await p.reload();
  await p.getByText("Song details", { exact: true }).click();
  await expect(p.getByLabel("Song title")).toHaveValue("Evening Sky");
  const songUrl = site + "/songs/" + slug + "/";
  assert.equal((await fetch(songUrl)).status, 404);
  await p.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(p.getByText("Published · Guitar")).toBeVisible();
  const html = await (await fetch(songUrl)).text();
  assert.ok(html.includes("Underneath the evening"));
  assert.ok(!html.includes("Local test only"));

  const publicPage = await browser.newPage();
  await publicPage.goto(songUrl);
  await publicPage
    .getByRole("button", { name: "Transpose up a semitone" })
    .click();
  await expect(publicPage.getByLabel("Current key")).toHaveText("Ab");
  await publicPage
    .getByRole("button", { name: "Show Ab guitar chord" })
    .click();
  await expect(publicPage.getByRole("dialog")).toBeVisible();
  await publicPage.keyboard.press("Escape");
  await publicPage.getByRole("button", { name: "Start autoscroll" }).click();
  await publicPage.close();
  const search = await (
    await fetch(site + "/api/catalogue/?q=Evening%20Sky")
  ).json();
  assert.ok(search.songs.some((s) => s.slug === slug));
  await p.getByLabel("Song title").fill("Evening Sky rehearsal");
  await expect(p.getByText(/Draft saved · revision/)).toBeVisible();
  assert.ok(
    !(await (await fetch(songUrl)).text()).includes("Evening Sky rehearsal"),
  );
  if (process.env.RIFF_SCREENSHOT_DIR) {
    const dir = process.env.RIFF_SCREENSHOT_DIR;
    await mkdir(dir, { recursive: true });
    for (const [device, width, height] of [
      ["desktop", 1440, 930],
      ["phone", 320, 740],
    ]) {
      await p.setViewportSize({ width, height });
      for (const [theme, value] of [
        ["light", "union-press"],
        ["dark", "dark-performance"],
      ]) {
        await p.evaluate(
          (v) => localStorage.setItem("riff-union.theme", v),
          value,
        );
        for (const [screen, url] of [
          ["dashboard", dashboard],
          ["editor", editor],
        ]) {
          await p.goto(url);
          if (screen === "dashboard")
            await p.getByLabel("Search catalogue").fill(slug);
          await expect(
            screen === "editor"
              ? p.getByRole("textbox", { name: "Lyrics", exact: true })
              : p.getByText("Evening Sky rehearsal", { exact: true }).first(),
          ).toBeVisible();
          await p.evaluate(() => globalThis.document.fonts.ready);
          assert.ok(
            await p.evaluate(
              () =>
                globalThis.document.documentElement.scrollWidth <=
                globalThis.innerWidth,
            ),
            "horizontal overflow",
          );
          await p.screenshot({
            path: dir + "/" + device + "-" + screen + "-" + theme + ".png",
          });
        }
      }
    }
  }
  await p.goto(editor);
  await p.getByRole("button", { name: "Unpublish", exact: true }).click();
  await expect(p.getByText("Draft · Guitar")).toBeVisible();
  assert.equal((await fetch(songUrl)).status, 404);
  await p.getByRole("button", { name: "Archive", exact: true }).click();
  await p.getByRole("button", { name: "Restore", exact: true }).click();
  await expect(p.getByText("Draft · Guitar")).toBeVisible();
  await p.getByLabel("Previous revision").fill(originalRevision);
  await p.getByRole("button", { name: "Recover as draft" }).click();
  await expect(p.getByText(/Draft saved · revision/)).toBeVisible();
  await expect(
    p
      .getByRole("heading", { level: 1, name: "Evening Sky", exact: true })
      .first(),
  ).toBeVisible();
  await p.goto(dashboard);
  await p.getByLabel("Search catalogue").fill(slug);
  await expect(
    p.getByRole("link", { name: "Duplicate", exact: true }),
  ).toHaveCount(1);
  await p.getByRole("link", { name: "Duplicate", exact: true }).click();
  await expect(p.getByLabel("Song title")).toHaveValue("Evening Sky (copy)");
  await p.getByRole("button", { name: "Save draft" }).click();
  await expect(p.getByText(/Draft saved · revision/)).toBeVisible();
  console.log(
    "Passed administrator login, draft creation, visual placement, ChordPro, save/reopen, publish/search, SSR, private revision, unpublish, archive and restore.",
  );
} finally {
  await browser.close();
}
