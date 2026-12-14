import { test, expect } from "@playwright/test";
test("popular songs share the language filter, switch periods and yield to search", async ({
  page,
}) => {
  await page.route("**/api/popular/**", (route) => {
    const params = new URL(route.request().url()).searchParams;
    const rows = [
      {
        slug: "porch-light",
        title: "Porch Light",
        artist: "Riff Union",
        key: "C",
        language: "English",
        movement: 2,
      },
      {
        slug: "kadalkkaattu",
        title: "കടൽക്കാറ്റ്",
        artist: "Riff Union",
        key: "D",
        language: "Malayalam",
        movement: null,
      },
    ];
    return route.fulfill({
      json:
        params.get("period") === "today"
          ? []
          : rows.filter(
              (row) =>
                !params.get("lang") || row.language === params.get("lang"),
            ),
    });
  });
  await page.goto("/");
  const chart = page.getByRole("region", { name: "Popular songs" });
  await expect(
    chart.getByRole("button", { name: "This week" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(chart.getByRole("link")).toHaveCount(2);
  await expect(chart.getByRole("img", { name: "Up" })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await chart.getByText("Today").click();
  await expect(chart.getByRole("status")).toContainText("No song activity");
  await chart.getByText("All time").click();
  await page.getByRole("button", { name: "Malayalam", exact: true }).click();
  await expect(chart.getByRole("link")).toHaveCount(1);
  await page.getByRole("searchbox").fill("rain");
  await expect(chart).toHaveCount(0);
  await page.getByRole("searchbox").clear();
  await chart.getByRole("link").click();
  await expect(page).toHaveURL(/songs\/kadalkkaattu\//);
});
