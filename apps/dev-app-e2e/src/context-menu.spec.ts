import { test, expect } from '@playwright/test';

test('row and header context menus open with custom items', async ({
  page,
}) => {
  await page.goto('/components/data-grid/context-menu');
  const rowGrid = page.locator('oge-grid').first();
  await expect(rowGrid.locator('.oge-row').first()).toBeVisible();

  // row menu: custom items, disabled entry, action feedback
  await rowGrid.locator('.oge-row').first().click({ button: 'right' });
  const menu = page.locator('.oge-context-menu');
  await expect(menu).toBeVisible();
  await expect(
    menu.locator('.oge-menu-item', { hasText: 'Delete (no permission)' }),
  ).toBeDisabled();
  await menu.locator('.oge-menu-item', { hasText: 'Duplicate' }).click();
  await expect(page.locator('.oge-context-menu')).toHaveCount(0);
  await expect(page.getByText('duplicate #').first()).toBeVisible();

  // header menu: built-ins plus the injected custom item; Salary loses pins
  const headerGrid = page.locator('oge-grid').nth(1);
  await headerGrid
    .locator('.oge-header-cell', { hasText: 'Salary' })
    .click({ button: 'right' });
  await expect(menu).toBeVisible();
  await expect(
    menu.locator('.oge-menu-item', { hasText: 'Say hello to Salary' }),
  ).toBeVisible();
  await expect(
    menu.locator('.oge-menu-item', { hasText: 'Pin left' }),
  ).toHaveCount(0);

  // Escape closes it
  await page.keyboard.press('Escape');
  await expect(page.locator('.oge-context-menu')).toHaveCount(0);
});

// A real right-click, not a synthetic event: Chromium reports `detail === 0`
// on every `contextmenu`, which the menu once mistook for the keyboard and
// anchored under the element instead of at the pointer.
for (const fw of [
  { name: 'Angular', query: '' },
  { name: 'React', query: '?framework=react' },
]) {
  test(`[ogeContextMenu] opens at the pointer and a click on the target closes it (${fw.name})`, async ({
    page,
  }) => {
    await page.goto(`/components/overlay/tooltip-context-menu${fw.query}`);
    const target = page.getByText('Right-click here').first();
    await target.scrollIntoViewIfNeeded();
    const box = (await target.boundingBox())!;
    const menu = page.locator('.oge-popup:has([role="menu"])');

    for (const [dx, dy] of [
      [12, 8],
      [box.width - 30, box.height - 8],
    ]) {
      const x = box.x + dx;
      const y = box.y + dy;
      await page.mouse.click(x, y, { button: 'right' });
      await expect(menu).toBeVisible();
      await expect
        .poll(async () => {
          const at = (await menu.boundingBox())!;
          return Math.abs(at.x - x) < 8 && Math.abs(at.y - y) < 12;
        })
        .toBe(true);
    }

    // the target is the menu's anchor, and a plain click on it dismisses
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(menu).toHaveCount(0);
  });
}
