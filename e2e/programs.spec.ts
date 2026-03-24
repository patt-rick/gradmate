import { test, expect } from "@playwright/test";

test.describe("Programs Page (Public API)", () => {
  test("programs API returns data", async ({ request }) => {
    const response = await request.get("/api/programs");
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.programs).toBeDefined();
    expect(Array.isArray(data.programs)).toBe(true);
  });

  test("programs API supports search filter", async ({ request }) => {
    const response = await request.get("/api/programs?search=computer");
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.programs).toBeDefined();
  });

  test("programs API supports field filter", async ({ request }) => {
    const response = await request.get("/api/programs?field=Computer+Science");
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.programs).toBeDefined();
  });

  test("programs API supports country filter", async ({ request }) => {
    const response = await request.get("/api/programs?country=United+States");
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.programs).toBeDefined();
    expect(Array.isArray(data.programs)).toBe(true);
  });

  test("programs API supports maxTuition filter", async ({ request }) => {
    const response = await request.get("/api/programs?maxTuition=50000");
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.programs).toBeDefined();
    expect(Array.isArray(data.programs)).toBe(true);
  });

  test("programs page redirects unauthenticated users", async ({ page }) => {
    await page.goto("/programs");
    await expect(page).toHaveURL(/login/, { timeout: 5000 });
  });
});

test.describe("Scholarships API", () => {
  test("scholarships API returns data", async ({ request }) => {
    const response = await request.get("/api/scholarships");
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.scholarships).toBeDefined();
    expect(Array.isArray(data.scholarships)).toBe(true);
  });

  test("scholarships API supports country filter", async ({ request }) => {
    const response = await request.get("/api/scholarships?country=United+Kingdom");
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.scholarships).toBeDefined();
  });

  test("scholarships API matches profile correctly", async ({ request }) => {
    const profile = {
      gpa: 3.8,
      testScores: { gre: 325 },
      citizenship: "United States",
      fieldOfStudy: "Computer Science",
      budget: 100000,
      preferences: { countries: [], programTypes: [], financialNeed: false },
    };
    const response = await request.get(
      `/api/scholarships?matchProfile=${encodeURIComponent(JSON.stringify(profile))}`
    );
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.scholarships).toBeDefined();
    // All returned scholarships should be eligible (GPA >= minGPA, defaulting to 0 if unset)
    for (const s of data.scholarships) {
      expect(profile.gpa).toBeGreaterThanOrEqual(s.eligibility?.minGPA ?? 0);
    }
  });
});
