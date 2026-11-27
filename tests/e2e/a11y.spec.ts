import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const scan = async (page: Page) => {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s), e.g. ${v.nodes[0]?.target.join(' ')}`);
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
});

test('landing has no axe violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await scan(page)).toEqual([]);
});

test('launcher has no axe violations', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Open application launcher').click();
  await expect(page.getByPlaceholder('Search applications...')).toBeVisible();
  expect(await scan(page)).toEqual([]);
});

for (const app of ['experience', 'projects', 'settings']) {
  test(`${app} window has no axe violations`, async ({ page }) => {
    await page.goto(`#/app/${app}`);
    await page.waitForTimeout(600);
    expect(await scan(page)).toEqual([]);
  });
}
