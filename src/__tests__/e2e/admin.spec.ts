import { test, expect } from "@playwright/test";

test.describe("Admin Panel", () => {
  test.beforeEach(async ({ page }) => {
    // Login as admin before each test
    await page.goto("/");
    await page.fill('input[name="email"]', "admin@example.com");
    await page.fill('input[name="password"]', "password123");
    await page.click('button[type="submit"]');
    await page.waitForURL("/lab");

    // Navigate to admin
    await page.goto("/admin");
  });

  test("should display admin panel", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Painel Administrativo");
    await expect(page.locator("text=Configurações da IA")).toBeVisible();
    await expect(page.locator("text=Convites")).toBeVisible();
  });

  test("should display configuration form", async ({ page }) => {
    await expect(page.locator('label:has-text("Base URL")')).toBeVisible();
    await expect(page.locator('label:has-text("API Key")')).toBeVisible();
    await expect(page.locator('label:has-text("Modelo")')).toBeVisible();
    await expect(page.locator('button:has-text("Salvar")')).toBeVisible();
  });

  test("should switch to invites tab", async ({ page }) => {
    await page.click("text=Convites");

    await expect(page.locator('label:has-text("Email do aluno")')).toBeVisible();
    await expect(
      page.locator('button:has-text("Enviar Convite")')
    ).toBeVisible();
    await expect(page.locator("text=Convites Enviados")).toBeVisible();
  });

  test("should redirect non-admin users", async ({ page }) => {
    // Logout and login as regular user
    await page.goto("/api/auth/signout");
    await page.click('button[type="submit"]');
    await page.waitForURL("/");

    // Login as regular user
    await page.fill('input[name="email"]', "student@example.com");
    await page.fill('input[name="password"]', "password123");
    await page.click('button[type="submit"]');
    await page.waitForURL("/lab");

    // Try to access admin
    await page.goto("/admin");

    // Should redirect to lab
    await expect(page).toHaveURL("/lab");
  });
});
