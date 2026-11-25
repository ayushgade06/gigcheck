import { expect, test, type Page } from "@playwright/test";

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

test("sample (a) mule DM => HIGH risk with highlighted evidence", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/");
  await page.locator('[data-sample="mule"]').click();
  await expect(page.getByText("High risk", { exact: true })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("AI-assisted reading")).toBeVisible();
  expect(await page.locator("#results mark").count()).toBeGreaterThan(2);
  // Tapping a highlight focuses its explanation card.
  await page.locator("#results mark").first().click();
  await expect(page.locator("li[id^=flag-]:focus")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("sample (c) tutoring => True Pay below the HK$43.1 benchmark, and edits recalculate", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-sample="tutor"]').click();
  const real = page.getByTestId("real-hourly");
  await expect(real).toContainText("HK$37.8", { timeout: 30_000 });
  await expect(page.getByText("Below the HK$43.1 minimum-wage benchmark")).toBeVisible();
  await page.locator("#tp-transport").fill("0");
  await expect(real).toContainText("HK$45.0");
});

test("language toggle switches the UI to Traditional Chinese @any", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Before you say yes");
  await page.getByRole("button", { name: "繁中" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("答應之前");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant-HK");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("答應之前");
});

test("validation: too-short input shows an inline error @any", async ({ page }) => {
  await page.goto("/");
  await page.locator("#offer").fill("hi");
  await page.getByRole("button", { name: "Check this offer" }).click();
  await expect(page.locator("#offer-err")).toContainText("at least 10 characters");
});

test("Claude unavailable (invalid key) => rules-only result with a visible notice @rules-only", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/");
  await page.locator('[data-sample="mule"]').click();
  await expect(page.getByText("High risk", { exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Rule-based check only", { exact: true })).toBeVisible();
  await expect(page.getByText(/AI reading unavailable/)).toBeVisible();
  expect(await page.locator("#results mark").count()).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
