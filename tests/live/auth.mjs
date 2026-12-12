// Exercise a disposable local stack with real email verification and real user JWTs.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

function loopback(value) {
  const url = new URL(value);
  assert.equal(url.protocol, "http:");
  assert.ok(["localhost", "127.0.0.1"].includes(url.hostname));
  return url.origin;
}
const site = loopback(process.env.RIFF_TEST_SITE ?? "http://localhost:3000");
const api = loopback(process.env.SUPABASE_URL ?? "http://127.0.0.1:54321");
const mail = loopback(process.env.RIFF_TEST_MAIL ?? "http://127.0.0.1:54324");
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
assert.ok(
  key?.startsWith("sb_publishable_"),
  "Supply a disposable local publishable key.",
);
const pass = randomUUID(),
  newPass = randomUUID();
const browser = await chromium.launch();
async function emailLink(address, route) {
  for (let i = 0; i < 50; i++) {
    const response = await fetch(mail + "/api/v1/messages");
    assert.ok(response.ok);
    const { messages } = await response.json();
    for (const m of messages.filter((m) =>
      m.To.some((to) => to.Address === address),
    )) {
      const detail = await (
        await fetch(mail + "/api/v1/message/" + m.ID)
      ).json();
      const link = detail.HTML?.match(/href="([^"]+)"/)?.[1];
      if (!link) continue;
      const url = new URL(link);
      if (
        url.origin === site &&
        url.pathname === route &&
        url.hash.startsWith("#token_hash=")
      )
        return url.href;
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw Error(
    "Expected verification email was not delivered with the configured template.",
  );
}
async function user() {
  const address = "riff-" + randomUUID() + "@example.test";
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(site + "/auth/register/");
  await page.getByLabel("Email", { exact: true }).fill(address);
  await page.getByLabel("Password", { exact: true }).fill(pass);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("status")).toContainText("inbox");
  const client = createClient(api, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const blocked = await client.auth.signInWithPassword({
    email: address,
    password: pass,
  });
  assert.equal(blocked.error?.code, "email_not_confirmed");
  await page.goto(await emailLink(address, "/auth/verify/"));
  await page.getByRole("button", { name: "Verify email" }).click();
  await page.getByLabel("Display name").fill("Riff musician");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByRole("status")).toHaveText("Profile saved.");
  await page.reload();
  await expect(page.getByLabel("Display name")).toHaveValue("Riff musician");
  const signed = await client.auth.signInWithPassword({
    email: address,
    password: pass,
  });
  assert.ok(!signed.error && signed.data.user);
  const refreshed = await client.auth.refreshSession();
  assert.equal(refreshed.data.user?.id, signed.data.user.id);
  return { page, address, client, id: signed.data.user.id };
}
try {
  const first = await user(),
    second = await user();
  const read = await second.client
    .from("profiles")
    .select("*")
    .eq("user_id", first.id);
  assert.equal(read.error, null);
  assert.deepEqual(read.data, []);
  const write = await second.client
    .from("profiles")
    .update({ display_name: "Another musician" })
    .eq("user_id", first.id)
    .select();
  assert.equal(write.error, null);
  assert.deepEqual(write.data, []);
  const { page, address } = first;
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(site + "/");
  await page.goto(site + "/auth/forgot/");
  await page.getByLabel("Email", { exact: true }).fill(address);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("status")).toContainText("reset link");
  await page.goto(await emailLink(address, "/auth/recover/"));
  await page.getByLabel("New password", { exact: true }).fill(newPass);
  await page.getByRole("button", { name: "Reset password" }).click();
  await expect(page.getByRole("status")).toHaveText("Password updated.");
  await page.getByRole("link", { name: "Open profile" }).click();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(site + "/");
  assert.equal(
    (
      await first.client.auth.signInWithPassword({
        email: address,
        password: pass,
      })
    ).error?.code,
    "invalid_credentials",
  );
  await page.goto(site + "/auth/login/");
  await page.getByLabel("Email", { exact: true }).fill(address);
  await page.getByLabel("Password", { exact: true }).fill(newPass);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByLabel("Display name")).toHaveValue("Riff musician");
  console.log(
    "Passed real registration, unverified login rejection, email verification, profile persistence, two-user isolation, logout, recovery, password rotation and login.",
  );
} finally {
  await browser.close();
}
