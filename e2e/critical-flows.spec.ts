import { test, expect } from '@playwright/test';

test.describe('Critical User Flows', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en');
  });

  test.describe('Homepage', () => {
    test('should load homepage with hero section', async ({ page }) => {
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('text=Buy, Sell & Rent')).toBeVisible();
    });

    test('should have language switcher', async ({ page }) => {
      await expect(page.locator('button:has-text("EN")')).toBeVisible();
      await expect(page.locator('button:has-text("PS")')).toBeVisible();
      await expect(page.locator('button:has-text("FA")')).toBeVisible();
    });

    test('should navigate to Pashto locale', async ({ page }) => {
      await page.click('button:has-text("PS")');
      await expect(page).toHaveURL(/\/ps/);
      // Check RTL direction
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    });

    test('should navigate to Dari locale', async ({ page }) => {
      await page.click('button:has-text("FA")');
      await expect(page).toHaveURL(/\/fa/);
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    });
  });

  test.describe('Search', () => {
    test('should navigate to search page', async ({ page }) => {
      await page.click('a:has-text("Search")');
      await expect(page).toHaveURL(/\/search/);
    });

    test('should show search results', async ({ page }) => {
      await page.goto('/en/search?q=car');
      await expect(page.locator('text=Results Found')).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe('Listing Detail', () => {
    test('should load listing detail page', async ({ page }) => {
      // Navigate to a listing (using first listing from search)
      await page.goto('/en/search');
      const firstListing = page.locator('[data-testid="listing-card"]').first();
      if (await firstListing.count() > 0) {
        await firstListing.click();
        await expect(page).toHaveURL(/\/listing\//);
      }
    });
  });

  test.describe('Authentication', () => {
    test('should navigate to login page', async ({ page }) => {
      await page.click('a:has-text("Login")');
      await expect(page).toHaveURL(/\/login/);
      await expect(page.locator('input[type="email"]')).toBeVisible();
      await expect(page.locator('input[type="password"]')).toBeVisible();
    });

    test('should navigate to signup page', async ({ page }) => {
      await page.click('a:has-text("Register")');
      await expect(page).toHaveURL(/\/signup/);
    });
  });

  test.describe('Post Ad', () => {
    test('should redirect to login when not authenticated', async ({ page }) => {
      await page.goto('/en/post-ad');
      await expect(page).toHaveURL(/\/login/);
    });
  });

  test.describe('Mobile Responsiveness', () => {
    test('should work on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/en');
      await expect(page.locator('h1')).toBeVisible();
    });

    test('should show mobile bottom navigation', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/en');
      await expect(page.locator('nav[role="navigation"]')).toBeVisible();
    });
  });
});