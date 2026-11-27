import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.goto('#/app/dsa');
});

const pick = async (page: import('@playwright/test').Page, group: string, label: string) => {
  const win = page.getByRole('dialog', { name: 'DSA Lab' });
  const nav = win.getByRole('navigation', { name: 'Algorithms' });
  await expect(nav.or(win.getByLabel('Algorithm'))).toBeVisible();
  if (await nav.isVisible()) await nav.getByRole('button', { name: label, exact: true }).click();
  else await win.getByLabel('Algorithm').selectOption({ label: `${group}: ${label}` });
  return win;
};

test('stepping a sort advances the step counter and back again', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'DSA Lab' });
  const inspector = win.getByRole('complementary', { name: 'Inspector' });
  await expect(inspector.getByText(/^1 \/ \d+$/)).toBeVisible();
  await win.getByRole('button', { name: /^Step forward/ }).click();
  await win.getByRole('button', { name: /^Step forward/ }).click();
  await expect(inspector.getByText(/^3 \/ \d+$/)).toBeVisible();
  await win.getByRole('button', { name: /^Step back/ }).click();
  await expect(inspector.getByText(/^2 \/ \d+$/)).toBeVisible();
});

test('the inspector offers a labelled Java reference', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'DSA Lab' });
  await win.getByRole('tab', { name: 'Reference implementation (Java)' }).click();
  await expect(win.getByText('static void bubbleSort(int[] a)')).toBeVisible();
});

test('binary search finds the default target', async ({ page }) => {
  const win = await pick(page, 'Searching', 'Binary search');
  const forward = win.getByRole('button', { name: /^Step forward/ });
  while (await forward.isEnabled()) await forward.click();
  await expect(win.getByRole('complementary', { name: 'Inspector' }).getByText(/^index \d+$/)).toBeVisible();
  await expect(forward).toBeDisabled();
});

test('systems demos carry the illustrative-demo labels', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'DSA Lab' });
  await win.getByRole('tab', { name: 'Systems demos' }).click();
  await expect(win.getByText("Illustrative demo inspired by Gatekeeper. Not the project's code.")).toBeVisible();
  await expect(win.getByText("Illustrative demo inspired by Jeevan Setu. Not the project's code.")).toBeVisible();
  await expect(win.getByText(/^route: \d+ blocks, cost \d+$/)).toBeVisible();
});

test('practice log shows an empty state, never invented counts', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'DSA Lab' });
  await win.getByRole('tab', { name: 'Practice log' }).click();
  await expect(win.getByText('Nothing logged yet')).toBeVisible();
});
