import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.goto('#/app/settings');
});

const openSection = async (page: import('@playwright/test').Page, name: string) => {
  const win = page.getByRole('dialog', { name: 'Settings' });
  const nav = win.getByRole('navigation', { name: 'Settings sections' });
  await expect(nav.or(win.getByLabel('Section'))).toBeVisible();
  if (await nav.isVisible()) await nav.getByRole('button', { name, exact: true }).click();
  else await win.getByLabel('Section').selectOption({ label: name });
  return win;
};

test('theme cards switch the theme and mark the selection', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Settings' });
  await win.getByRole('radio', { name: /Mist/ }).check({ force: true });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'mist');
  await expect(win.getByRole('radio', { name: /Mist/ })).toBeChecked();
  await expect(win.getByRole('radio', { name: /Obsidian/ })).not.toBeChecked();
});

test('wallpaper sliders write the scrim and blur variables', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Settings' });
  await win.getByLabel('Wallpaper blur').fill('6');
  await expect(page.locator('html')).toHaveAttribute('style', /--wallpaper-blur: 6px/);
});

test('reset asks for confirmation, then restores defaults', async ({ page }) => {
  const win = await openSection(page, 'Terminal');
  await win.getByLabel('Font size').fill('17');
  await win.getByRole('button', { name: 'Reset workspace' }).click();
  const dialog = page.getByRole('dialog', { name: 'Reset the workspace?' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(win.getByLabel('Font size')).toHaveValue('17');
  await win.getByRole('button', { name: 'Reset workspace' }).click();
  await dialog.getByRole('button', { name: 'Reset' }).click();
  await expect(win.getByLabel('Font size')).toHaveValue('14');
});

test('keyboard and about sections show real content', async ({ page }) => {
  let win = await openSection(page, 'Keyboard');
  await expect(win.getByText('Show the desktop')).toBeVisible();
  win = await openSection(page, 'About this workspace');
  await expect(win.getByText('Version')).toBeVisible();
  await expect(win.getByRole('link', { name: /VinayKumarVangala\.github\.io/ })).toBeVisible();
});
