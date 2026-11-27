import { test, expect } from '@playwright/test';

const WORK = [
  { role: 'Technical Engineer', org: 'Hyderabad City Police, IT Cell' },
  { role: 'Infrastructure & Systems Engineering Intern', org: 'Medapati Technologies Pvt. Ltd.' },
  { role: 'Community and Open-Source Contributor', org: 'Swecha Telangana' },
  { role: 'AI and DevOps Tech Lead', org: 'VISWAM.ai' },
  { role: 'Trainee', org: 'SV Global Services Pvt. Ltd.' },
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.sessionStorage.setItem('vk-entrance-played', '1'));
  await page.goto('#/app/experience');
});

test('timeline has a node per work entry and community role', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'Experience' });
  const timeline = win.getByRole('list', { name: 'Experience timeline' });
  await expect(timeline.getByRole('listitem')).toHaveCount(8);
  for (const { role, org } of WORK) {
    await expect(timeline.getByText(role, { exact: true })).toBeVisible();
    await expect(timeline.getByText(org, { exact: true })).toBeVisible();
  }
  await expect(win.getByText('Hyderabad City Police', { exact: false }).first()).toBeVisible();
  await expect(win.getByText("Welcome to VK's Workspace")).toHaveCount(0);
});

test('a node expands to the verbatim resume bullets, one at a time', async ({ page }) => {
  const timeline = page.getByRole('list', { name: 'Experience timeline' });
  const hcp = timeline.getByRole('button', { name: /Technical Engineer/ });
  await hcp.click();
  await expect(hcp).toHaveAttribute('aria-expanded', 'true');
  await expect(timeline.getByText('Developed software solutions to automate field operations and digitize manual workflows.')).toBeVisible();
  await timeline.getByRole('button', { name: /AI and DevOps Tech Lead/ }).click();
  await expect(hcp).toHaveAttribute('aria-expanded', 'false');
  await expect(timeline.getByText('Trained and fine-tuned transformer models (BERT, GPT) for Indic languages.')).toBeVisible();
});

test('filter narrows the timeline', async ({ page }) => {
  const timeline = page.getByRole('list', { name: 'Experience timeline' });
  await page.getByRole('radio', { name: 'Community and leadership' }).click();
  await expect(timeline.getByRole('listitem')).toHaveCount(4);
  await page.getByRole('radio', { name: 'Work and training' }).click();
  await expect(timeline.getByRole('listitem')).toHaveCount(5);
});

test('career chart renders three lanes and selects entries', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The chart collapses to a logo strip in narrow windows');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.reload();
  const win = page.getByRole('dialog', { name: 'Experience' });
  await expect(win.getByRole('list', { name: 'Work and training' }).getByRole('button')).toHaveCount(5);
  await expect(win.getByRole('list', { name: 'Education' }).getByRole('listitem')).toHaveCount(3);
  await expect(win.getByText('Roles (dates not set)')).toBeVisible();
  await win.getByRole('button', { name: /^AI and DevOps Tech Lead, VISWAM\.ai/ }).click();
  await expect(win.getByRole('list', { name: 'Experience timeline' }).getByRole('button', { name: /AI and DevOps Tech Lead/ })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
});

test('narrow windows show the compact strip instead of the chart', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Only narrow windows collapse the chart');
  const win = page.getByRole('dialog', { name: 'Experience' });
  await expect(win.getByRole('navigation', { name: 'Career at a glance' }).getByRole('button')).toHaveCount(5);
  await expect(win.getByText('Roles (dates not set)')).toHaveCount(0);
});
