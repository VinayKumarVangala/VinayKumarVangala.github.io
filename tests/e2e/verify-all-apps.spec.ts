import { test, expect } from '@playwright/test';

const APPS: Array<{ id: string; title: string; unique: string }> = [
  { id: 'home', title: 'Home', unique: 'Selected interests' },
  { id: 'about', title: 'About', unique: 'Introduction' },
  { id: 'experience', title: 'Experience', unique: 'Hyderabad City Police' },
  { id: 'projects', title: 'Projects', unique: 'Project Laboratory' },
  { id: 'dsa', title: 'DSA Lab', unique: 'Algorithm visualizers' },
  { id: 'stack', title: 'Stack', unique: 'Skills map' },
  { id: 'open-source', title: 'Open Source', unique: 'GitHub Profile' },
  { id: 'terminal', title: 'Terminal', unique: 'Available commands' },
  { id: 'resume', title: 'Resume', unique: 'Download PDF' },
  { id: 'contact', title: 'Contact', unique: 'Get in touch' },
  { id: 'settings', title: 'Settings', unique: 'Theme' },
];

for (const app of APPS) {
  test(`[desktop] ${app.title} renders own content, not identity`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    // Wait for dock to be fully rendered
    await page.locator('button[aria-label="Home"]').last().waitFor({ state: 'visible' });
    await page.locator(`button[aria-label="${app.title}"]`).last().click();
    await page.waitForTimeout(1000);
    await expect(page.locator(`text=${app.unique}`).first()).toBeVisible();
    await page.screenshot({ path: `test-artifacts/all-${app.id}.png`, fullPage: true });
  });
}

test('[desktop] Terminal renders own content via hash route', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('#/app/terminal');
  await page.waitForTimeout(1000);
  await expect(page.locator('text=Available commands')).toBeVisible();
});