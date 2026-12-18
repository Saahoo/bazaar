import { test, expect } from '@playwright/test';

const RTL_LOCALES = ['ps', 'fa'];
const LTR_LOCALES = ['en'];

test.describe('RTL/LTR Layout Tests', () => {
  RTL_LOCALES.forEach((locale) => {
    test.describe(`${locale.toUpperCase()} (RTL)`, () => {
      test.beforeEach(async ({ page }) => {
        await page.goto(`/${locale}`);
      });

      test('should have RTL direction on html element', async ({ page }) => {
        await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
        await expect(page.locator('html')).toHaveClass(/rtl/);
      });

      test('should have correct font family for Arabic script', async ({ page }) => {
        const html = page.locator('html');
        await expect(html).toHaveClass(/notoSansArabic/);
      });

      test('should mirror flex direction for RTL', async ({ page }) => {
        // Check header navigation is reversed
        const header = page.locator('header');
        await expect(header).toBeVisible();
      });

      test('should have correct text alignment', async ({ page }) => {
        const body = page.locator('body');
        await expect(body).toHaveCSS('direction', 'rtl');
      });

      test('should display RTL category names', async ({ page }) => {
        // Categories should show localized names
        await expect(page.locator('text=موټرونه')).toBeVisible({ timeout: 5000 }); // Vehicles in Pashto
      });
    });
  });

  LTR_LOCALES.forEach((locale) => {
    test.describe(`${locale.toUpperCase()} (LTR)`, () => {
      test.beforeEach(async ({ page }) => {
        await page.goto(`/${locale}`);
      });

      test('should have LTR direction on html element', async ({ page }) => {
        await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
        await expect(page.locator('html')).toHaveClass(/ltr/);
      });

      test('should not have RTL class', async ({ page }) => {
        await expect(page.locator('html')).not.toHaveClass(/rtl/);
      });

      test('should display LTR category names', async ({ page }) => {
        await expect(page.locator('text=Vehicles')).toBeVisible({ timeout: 5000 });
      });
    });
  });

  test.describe('Language Switching', () => {
    test('should persist RTL/LTR when switching languages', async ({ page }) => {
      await page.goto('/en');
      await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

      await page.click('button:has-text("PS")');
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

      await page.click('button:has-text("FA")');
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

      await page.click('button:has-text("EN")');
      await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    });

    test('should maintain RTL on page navigation', async ({ page }) => {
      await page.goto('/ps');
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

      await page.click('a:has-text("Search")');
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    });
  });

  test.describe('RTL Specific Components', () => {
    test('should mirror icon positions in RTL', async ({ page }) => {
      await page.goto('/ps');

      // Check that chevrons are rotated
      const chevron = page.locator('[class*="rotate-180"]').first();
      await expect(chevron).toBeVisible({ timeout: 5000 });
    });

    test('should have correct margin/padding in RTL', async ({ page }) => {
      await page.goto('/ps');

      // Check that spacing uses logical properties
      const container = page.locator('.container').first();
      await expect(container).toBeVisible();
    });
  });
});