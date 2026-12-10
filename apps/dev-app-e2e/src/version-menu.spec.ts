import { test, expect } from '@playwright/test';

test('the header shows the published docs version', async ({ page }) => {
  await page.goto('/components/data-grid?tab=api');

  // No archived version is listed, so there is no switch, only the label.
  await expect(
    page.getByRole('combobox', { name: 'Documentation version' }),
  ).toHaveCount(0);
  await expect(page.locator('app-version-menu .app-version-label')).toHaveText(
    /^v\d+\.\d+\.\d+$/,
  );
});
