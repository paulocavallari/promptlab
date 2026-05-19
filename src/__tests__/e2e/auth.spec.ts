import { test, expect } from "@playwright/test";

test.describe("Authentication", () => {
  test("should display login page", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("h1")).toContainText("PromptLab");
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toContainText("Entrar");
  });

  test("should show error with invalid credentials", async ({ page }) => {
    await page.goto("/");

    await page.fill('input[name="email"]', "invalid@example.com");
    await page.fill('input[name="password"]', "wrongpassword");
    await page.click('button[type="submit"]');

    await expect(page.locator("text=Email ou senha incorretos")).toBeVisible();
  });

  test("should redirect to lab after successful login", async ({ page }) => {
    // This test requires a test user to be created in the database
    // For now, we'll test the UI flow
    await page.goto("/");

    await page.fill('input[name="email"]', "admin@example.com");
    await page.fill('input[name="password"]', "password123");
    await page.click('button[type="submit"]');

    // Should redirect to /lab
    await expect(page).toHaveURL("/lab");
  });

  test("should redirect unauthenticated user to login", async ({ page }) => {
    await page.goto("/lab");

    // Should redirect to login page
    await expect(page).toHaveURL("/");
  });
});
