import { test, expect } from "@playwright/test";

test.describe("Smoke Tests", () => {
  test("homepage returns HTTP 200", async ({ request }) => {
    const response = await request.get("/");
    expect(response.status()).toBe(200);
  });

  test("landing page renders with correct title and primary CTA", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/GradMate/);
    await expect(page.getByRole("link", { name: /start for free/i })).toBeVisible();
  });

  test("login page is reachable and renders sign-in form", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
  });

  test("programs API is reachable", async ({ request }) => {
    const response = await request.get("/api/programs");
    expect(response.status()).toBe(200);
  });

  test("scholarships API is reachable", async ({ request }) => {
    const response = await request.get("/api/scholarships");
    expect(response.status()).toBe(200);
  });
});
