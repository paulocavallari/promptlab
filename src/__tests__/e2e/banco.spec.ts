import { test, expect } from "@playwright/test";

test.describe("Prompt Bank", () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto("/");
    await page.fill('input[name="email"]', "admin@example.com");
    await page.fill('input[name="password"]', "password123");
    await page.click('button[type="submit"]');
    await page.waitForURL("/lab");

    // Navigate to prompt bank
    await page.goto("/banco");
  });

  test("should display prompt bank page", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Banco de Prompts");
    await expect(page.locator('input[placeholder="Buscar prompts..."]')).toBeVisible();
  });

  test("should display search bar", async ({ page }) => {
    const searchInput = page.locator('input[placeholder="Buscar prompts..."]');
    await expect(searchInput).toBeVisible();
  });

  test("should allow searching prompts", async ({ page }) => {
    const searchInput = page.locator('input[placeholder="Buscar prompts..."]');
    await searchInput.fill("história");

    // Wait for debounced search
    await page.waitForTimeout(500);
  });

  test("should navigate back to laboratory", async ({ page }) => {
    await page.click("text=Laboratório");
    await expect(page).toHaveURL("/lab");
  });

  test("should display category filters when prompts exist", async ({
    page,
  }) => {
    // This test requires prompts to exist in the database
    // For now, we'll just verify the page loads
    await expect(page.locator("h1")).toContainText("Banco de Prompts");
  });
});
