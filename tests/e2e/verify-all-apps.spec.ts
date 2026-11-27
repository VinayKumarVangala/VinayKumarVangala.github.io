import { test, expect } from '@playwright/test';

// Each enabled app must show a string unique to its own screen. Update the string when a screen is rebuilt.
const APPS: Array<{ id: string; title: string; unique: string }> = [
  { id: 'about', title: 'About', unique: 'Introduction' },
  { id: 'experience', title: 'Experience', unique: 'Hyderabad City Police' },
  { id: 'projects', title: 'Projects', unique: 'Facial Attendance' },
  { id: 'open-source', title: 'Open Source', unique: 'Swecha Telangana' },
  { id: 'terminal', title: 'Terminal', unique: 'vinay@workspace: ~' },
  { id: 'resume', title: 'Resume', unique: 'Download PDF' },
  { id: 'contact', title: 'Contact', unique: 'Get in touch' },
  { id: 'settings', title: 'Settings', unique: 'Reset to defaults' },
];

for (const app of APPS) {
  test(`${app.title} window renders its own content`, async ({ page }, testInfo) => {
    await page.goto(`#/app/${app.id}`);
    const win = page.getByRole('dialog', { name: app.title });
    await expect(win).toBeVisible();
    await expect(win.getByText(app.unique, { exact: false }).first()).toBeVisible();
    await page.screenshot({ path: `test-artifacts/app-${app.id}-${testInfo.project.name}.png` });
  });
}
