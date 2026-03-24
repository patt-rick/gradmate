import { test, expect } from "@playwright/test";

test.describe("AI Generate API", () => {
  test("generate endpoint requires authentication", async ({ request }) => {
    const response = await request.post("/api/generate", {
      data: {
        type: "sop",
        userProfile: { gpa: 3.5, testScores: {}, citizenship: "US", fieldOfStudy: "CS", budget: 50000, preferences: { countries: [], programTypes: [], financialNeed: false } },
      },
    });
    expect(response.status()).toBe(401);
  });

  test("generate page redirects unauthenticated users", async ({ page }) => {
    await page.goto("/generate");
    await expect(page).toHaveURL(/login/, { timeout: 5000 });
  });
});

test.describe("User API", () => {
  test("user endpoint requires authentication", async ({ request }) => {
    const response = await request.get("/api/user");
    expect(response.status()).toBe(401);
  });

  test("user export requires authentication", async ({ request }) => {
    const response = await request.get("/api/user/export");
    expect(response.status()).toBe(401);
  });
});

test.describe("Notifications API", () => {
  test("notifications endpoint requires authentication", async ({ request }) => {
    const response = await request.post("/api/notifications");
    expect(response.status()).toBe(401);
  });
});
