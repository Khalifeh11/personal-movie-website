import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/");
  // Wait for the app to mount (hashchange listener attached) before tests change the hash.
  await page.locator("h1").waitFor();
});

const drawer = (page: Page) => page.getByRole("dialog", { name: "Filters" });
const total = async (page: Page) => Number((await drawer(page).getByText(/titles? match/).textContent())!.split(" ")[0]);

async function openFilters(page: Page) {
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await expect(drawer(page)).toBeVisible();
}

test("type filter writes the hash and persists across reload", async ({ page }) => {
  await openFilters(page);
  await drawer(page).getByRole("button", { name: "Series", exact: true }).click();
  await expect(page).toHaveURL(/type=Series/);
  await expect(drawer(page)).toContainText(/\d+ titles? match/);
  await page.reload();
  await openFilters(page);
  await expect(drawer(page).getByRole("button", { name: "Series", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("runtime filter shrinks the deck", async ({ page }) => {
  await openFilters(page);
  const before = await total(page);
  await drawer(page).getByRole("button", { name: "Under 100 min" }).click();
  await expect.poll(() => total(page)).toBeLessThan(before);
  await expect(page).toHaveURL(/rt=short/);
});

test("Escape and the close button both close the drawer", async ({ page }) => {
  await openFilters(page);
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toBeHidden();
  await openFilters(page);
  await drawer(page).getByRole("button", { name: "Close filters" }).click();
  await expect(drawer(page)).toBeHidden();
});

