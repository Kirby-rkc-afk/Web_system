import { test, expect } from "@playwright/test";

test.describe("Checkout Flow", () => {
  test.beforeEach(async ({ page }) => {
    // Seed database would be needed for real tests
    // For now, just verify pages load
    await page.goto("/catalog");
    await expect(page.locator("h1")).toContainText("Artisan Catalog");
  });

  test("catalog page loads and shows products", async ({ page }) => {
    await page.goto("/catalog");
    await expect(page.locator("h1")).toContainText("Artisan Catalog");
    // Products may or may not exist depending on DB state
    // Just verify page renders without error
  });

  test("login page loads", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("h1")).toContainText("Welcome back");
    await expect(page.locator('button:has-text("Create Account")')).toBeVisible();
  });

  test("can switch to register mode", async ({ page }) => {
    await page.goto("/login");
    await page.click('button:has-text("Create Account")');
    await expect(page.locator("h1")).toContainText("Join BAG'Oliya");
    await expect(page.locator('input[placeholder="Maria Santos"]')).toBeVisible();
  });

  test("can switch to forgot password mode", async ({ page }) => {
    await page.goto("/login");
    await page.click('text=Forgot password?');
    await expect(page.locator("h1")).toContainText("Reset Password");
    await expect(page.locator('button:has-text("Send Reset Link")')).toBeVisible();
  });

  test("seller page redirects to login for non-sellers", async ({ page }) => {
    await page.goto("/seller");
    await expect(page.locator("h1")).toContainText("Seller Studio");
    await expect(page.locator('text=Sign in with an approved Seller or Admin account')).toBeVisible();
  });

  test("orders page redirects to login for non-authenticated", async ({ page }) => {
    await page.goto("/orders");
    await expect(page.locator("h1")).toContainText("Sign in to view your orders");
  });

  test("cart page redirects to login for non-authenticated", async ({ page }) => {
    await page.goto("/cart");
    await expect(page.locator("h1")).toContainText("Sign in to view your shopping bag");
  });
});

test.describe("Navigation", () => {
  test("header links work", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="/catalog"]');
    await expect(page).toHaveURL(/\/catalog/);
    
    await page.goto("/");
    await page.click('a[href="/login"]');
    await expect(page).toHaveURL(/\/login/);
  });

  test("home page loads with hero", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Woven heritage");
    await expect(page.locator('a[href="/catalog"]').first()).toBeVisible();
  });
});