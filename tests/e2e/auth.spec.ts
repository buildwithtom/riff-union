import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
test("public auth forms support autofill, password visibility, validation and return navigation", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Log in", exact: true }).click();
  await expect(page.getByLabel("Email", { exact: true })).toHaveAttribute(
    "autocomplete",
    "username",
  );
  await page.getByRole("link", { name: "Create account" }).click();
  await expect(
    page.getByRole("heading", { name: "Create account", exact: true }),
  ).toBeVisible();
  if (
    await page.getByText("Account access is unavailable on this site.").count()
  ) {
    await expect(
      page.getByRole("button", { name: "Create account" }),
    ).toBeDisabled();
  } else {
    await page
      .getByLabel("Email", { exact: true })
      .fill("musician@example.test");
    const password = page.getByLabel("Password", { exact: true });
    await password.fill("short");
    await page.getByRole("button", { name: "Show password" }).click();
    await expect(password).toHaveAttribute("type", "text");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByRole("main").getByRole("alert")).toContainText(
      "12 characters",
    );
  }
  for (const theme of ["union-press", "dark-performance"]) {
    if (theme === "dark-performance")
      await page
        .getByRole("button", { name: "Dark mode", exact: true })
        .click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
  }
  await page.goto("/account/");
  await expect(page.getByText("Log in to open your profile.")).toBeVisible();
  await page.goto("/auth/callback/?next=https://example.test/");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "incomplete",
  );
  await expect(page).toHaveURL(/\/auth\/callback\/$/);
});

test("Studio requires login before showing any editor or catalogue data", async ({
  page,
}) => {
  for (const route of ["/studio/", "/studio/edit/"]) {
    await page.goto(route);
    await expect(
      page.getByRole("link", { name: "Log in to Song Studio" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Publish", exact: true }),
    ).toHaveCount(0);
  }
});
