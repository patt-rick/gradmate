import { test, expect } from "@playwright/test";

test.describe("Landing Page", () => {
  test("displays hero section and CTA", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/GradMate/);
    await expect(page.locator("h1")).toContainText("graduate program");
    await expect(page.getByRole("link", { name: /start for free/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /browse programs/i })).toBeVisible();
  });

  test("displays feature cards", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Program Discovery" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Scholarship Matching" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "AI Application Materials" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Deadline Reminders" })).toBeVisible();
  });

  test("navigation links work", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /sign in/i }).first().click();
    await expect(page).toHaveURL(/login/);
  });

  test("responsive layout at 375px width", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("link", { name: /start for free/i })).toBeVisible();
  });
});
