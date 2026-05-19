import { test, expect } from "@playwright/test";

test.describe("Laboratory", () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto("/");
    await page.fill('input[name="email"]', "admin@example.com");
    await page.fill('input[name="password"]', "password123");
    await page.click('button[type="submit"]');
    await page.waitForURL("/lab");
  });

  test("should display laboratory interface", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("PromptLab");
    await expect(page.locator('textarea')).toBeVisible();
    await expect(page.locator("text=Seu Prompt")).toBeVisible();
    await expect(page.locator("text=Resposta da IA")).toBeVisible();
  });

  test("should allow typing in prompt editor", async ({ page }) => {
    const textarea = page.locator("textarea");
    await textarea.fill("Explique a fotossíntese");

    await expect(textarea).toHaveValue("Explique a fotossíntese");
  });

  test("should show save button", async ({ page }) => {
    await expect(
      page.locator("text=Salvar no Banco de Prompts")
    ).toBeVisible();
  });

  test("should navigate to prompt bank", async ({ page }) => {
    await page.click("text=Banco de Prompts");
    await expect(page).toHaveURL("/banco");
  });

  test("should navigate to admin for admin users", async ({ page }) => {
    await page.click("text=Admin");
    await expect(page).toHaveURL("/admin");
  });
});
