# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: checkout.spec.ts >> Checkout Flow >> orders page redirects to login for non-authenticated
- Location: tests\e2e\checkout.spec.ts:44:3

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('h1')
Expected substring: "Artisan Catalog"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toContainText" locator('h1') with timeout 5000ms
  - waiting for locator('h1')

```

```yaml
- banner:
  - link "BAG'Oliya Home":
    - /url: /
    - text: BAG'Oliya HANDWOVEN PHILIPPINES
  - navigation "Main navigation":
    - link "Catalog":
      - /url: /catalog
    - link "Makers":
      - /url: /makers
    - link "Our Story":
      - /url: /our-story
  - button "Notifications"
  - link "Shopping bag":
    - /url: /cart
  - link "Wishlist":
    - /url: /wishlist
  - button "Switch to dark mode":
    - checkbox
  - link "Account":
    - /url: /login
    - text: U
  - search:
    - searchbox "Search"
    - text: /
    - paragraph: Press / to focus
- main:
  - heading "Artisan Catalog" [level=2]
  - paragraph: Browse handwoven bags directly from regional Filipino studios
  - tablist "Product categories":
    - tab "All" [selected]
  - combobox "Sort products":
    - option "Newest First" [selected]
    - 'option "Price: Low to High"'
    - 'option "Price: High to Low"'
    - option "Most Popular"
  - text: 0 products found
  - button "Clear all"
  - complementary "Filters":
    - group:
      - text: Price Range
      - spinbutton "Price Range"
      - text: –
      - spinbutton "Max"
      - text: Material
      - combobox "Material":
        - option "All Materials" [selected]
        - option "Abaca"
        - option "Rattan"
        - option "Pandan"
        - option "Buri"
        - option "Canvas"
        - option "Solihiya"
      - text: Color
      - combobox "Color":
        - option "All Colors" [selected]
        - option "Natural"
        - option "Brown"
        - option "Black"
        - option "Beige"
        - option "White"
      - paragraph:
        - strong: "Tip:"
        - text: Use the price range to find bags within your budget. All prices include VAT.
  - heading "No products match your filters" [level=3]
  - paragraph: Try adjusting your search or filter criteria.
  - button "Clear Filters"
  - paragraph: End of collection
- contentinfo:
  - link "BAG'Oliya Home":
    - /url: /
    - text: BAG'Oliya
  - paragraph: Handwoven Filipino artisanal bags connecting regional weavers directly with mindful buyers. Rooted in tradition, made for your everyday.
  - navigation "Footer navigation":
    - heading "Shop" [level=2]
    - link "All Bags":
      - /url: /catalog
    - link "Casual":
      - /url: /catalog?category=Casual
    - link "Premium":
      - /url: /catalog?category=Premium
    - link "Deluxe":
      - /url: /catalog?category=Deluxe
    - link "Artisan Studios":
      - /url: /makers
    - heading "Support" [level=2]
    - link "FAQ":
      - /url: /faq
    - link "Shipping & Delivery":
      - /url: /shipping
    - link "Returns & Exchanges":
      - /url: /returns
    - link "Contact Us":
      - /url: /contact
    - heading "Company" [level=2]
    - link "Our Story":
      - /url: /our-story
    - link "Sustainability":
      - /url: /sustainability
    - link "Careers":
      - /url: /careers
    - link "Press":
      - /url: /press
  - paragraph: © 2026 BAG'Oliya. All rights reserved.
  - link "Privacy Policy":
    - /url: /privacy
  - link "Terms of Service":
    - /url: /terms
  - link "Accessibility":
    - /url: /accessibility
- alert
```

# Test source

```ts
  1  | import { test, expect } from "@playwright/test";
  2  | 
  3  | test.describe("Checkout Flow", () => {
  4  |   test.beforeEach(async ({ page }) => {
  5  |     // Seed database would be needed for real tests
  6  |     // For now, just verify pages load
  7  |     await page.goto("/catalog");
> 8  |     await expect(page.locator("h1")).toContainText("Artisan Catalog");
     |                                      ^ Error: expect(locator).toContainText(expected) failed
  9  |   });
  10 | 
  11 |   test("catalog page loads and shows products", async ({ page }) => {
  12 |     await page.goto("/catalog");
  13 |     await expect(page.locator("h1")).toContainText("Artisan Catalog");
  14 |     // Products may or may not exist depending on DB state
  15 |     // Just verify page renders without error
  16 |   });
  17 | 
  18 |   test("login page loads", async ({ page }) => {
  19 |     await page.goto("/login");
  20 |     await expect(page.locator("h1")).toContainText("Welcome back");
  21 |     await expect(page.locator('button:has-text("Create Account")')).toBeVisible();
  22 |   });
  23 | 
  24 |   test("can switch to register mode", async ({ page }) => {
  25 |     await page.goto("/login");
  26 |     await page.click('button:has-text("Create Account")');
  27 |     await expect(page.locator("h1")).toContainText("Join BAG'Oliya");
  28 |     await expect(page.locator('input[placeholder="Maria Santos"]')).toBeVisible();
  29 |   });
  30 | 
  31 |   test("can switch to forgot password mode", async ({ page }) => {
  32 |     await page.goto("/login");
  33 |     await page.click('text=Forgot password?');
  34 |     await expect(page.locator("h1")).toContainText("Reset Password");
  35 |     await expect(page.locator('button:has-text("Send Reset Link")')).toBeVisible();
  36 |   });
  37 | 
  38 |   test("seller page redirects to login for non-sellers", async ({ page }) => {
  39 |     await page.goto("/seller");
  40 |     await expect(page.locator("h1")).toContainText("Seller Studio");
  41 |     await expect(page.locator('text=Sign in with an approved Seller or Admin account')).toBeVisible();
  42 |   });
  43 | 
  44 |   test("orders page redirects to login for non-authenticated", async ({ page }) => {
  45 |     await page.goto("/orders");
  46 |     await expect(page.locator("h1")).toContainText("Sign in to view your orders");
  47 |   });
  48 | 
  49 |   test("cart page redirects to login for non-authenticated", async ({ page }) => {
  50 |     await page.goto("/cart");
  51 |     await expect(page.locator("h1")).toContainText("Sign in to view your shopping bag");
  52 |   });
  53 | });
  54 | 
  55 | test.describe("Navigation", () => {
  56 |   test("header links work", async ({ page }) => {
  57 |     await page.goto("/");
  58 |     await page.click('a[href="/catalog"]');
  59 |     await expect(page).toHaveURL(/\/catalog/);
  60 |     
  61 |     await page.goto("/");
  62 |     await page.click('a[href="/login"]');
  63 |     await expect(page).toHaveURL(/\/login/);
  64 |   });
  65 | 
  66 |   test("home page loads with hero", async ({ page }) => {
  67 |     await page.goto("/");
  68 |     await expect(page.locator("h1")).toContainText("Woven heritage");
  69 |     await expect(page.locator('a[href="/catalog"]').first()).toBeVisible();
  70 |   });
  71 | });
```