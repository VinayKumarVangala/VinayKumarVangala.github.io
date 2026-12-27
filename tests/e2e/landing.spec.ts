import { test, expect } from '@playwright/test';

const skipIntro = async (page: import('@playwright/test').Page) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
  });
};

test('landing introduces the owner and links into the apps', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/');
  const desktop = page.getByRole('main', { name: 'Desktop' });
  await expect(desktop.getByText("Welcome to VK's Workspace")).toBeVisible();
  await expect(desktop.getByText(/^Good (morning|afternoon|evening)$/)).toBeVisible();
  await expect(desktop.getByRole('heading', { level: 1 })).toHaveAccessibleName('Vinay Kumar Vangala');
  await expect(page.getByText('Available')).toHaveCount(0);

  await desktop.getByRole('button', { name: 'Explore my work' }).click();
  await expect(page.getByRole('dialog', { name: 'Projects' })).toBeVisible();
  await expect(page).toHaveURL(/#\/app\/projects$/);
});

test('widgets show the current role and real counts, and no clock', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/');
  const now = page.getByRole('region', { name: 'Now' });
  await expect(now.getByText('Software Engineer Intern, IT Systems and Automation')).toBeVisible();
  await expect(now.getByText('since Sep 2026')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Local time' })).toHaveCount(0);
  const glance = page.getByRole('region', { name: 'At a glance' });
  // Screen-reader text carries the final value while the visible number counts up.
  for (const value of ['13', '18', '5']) await expect(glance.locator('.sr-only').filter({ hasText: new RegExp(`^${value}$`) })).toHaveCount(1);
});

test('the hero addresses the visitor: greeting, then the intro with only the name in bold', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/');
  const desktop = page.getByRole('main', { name: 'Desktop' });
  await expect(desktop.getByText("Welcome to VK's Workspace")).toBeVisible();
  await expect(desktop.getByText(/^Good (morning|afternoon|evening)$/)).toBeVisible();
  const intro = desktop.getByText("Hi, I'm Vinay Kumar Vangala. I build backend services", { exact: false });
  await expect(intro).toBeVisible();
  await expect(intro.locator('strong')).toHaveText(['Vinay Kumar Vangala']);
  await expect(desktop.getByText('to search apps')).toHaveCount(0);
  await expect(desktop.getByRole('heading', { level: 1 })).toHaveClass(/sr-only/);
});

test('entrance plays once per session and a key press skips it', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-entrance', 'play');
  await page.keyboard.press('Shift');
  await expect(page.locator('html')).not.toHaveAttribute('data-entrance', 'play');
  await page.reload();
  await expect(page.locator('html')).not.toHaveAttribute('data-entrance', 'play');
});

test('tour walks five coach marks and never returns once finished', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The tour is offered on wide screens');
  await page.setViewportSize({ width: 1440, height: 900 });
  await skipIntro(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Take the 30-second tour' }).click();
  for (let step = 1; step <= 5; step++) {
    await expect(page.getByText(`Step ${step} of 5`)).toBeVisible();
    await page.getByRole('button', { name: step === 5 ? 'Done' : 'Next' }).click();
  }
  await page.reload();
  await expect(page.getByRole('button', { name: 'Take the 30-second tour' })).toHaveCount(0);
});

test('desktop icons open apps with a single click', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop icons appear on wide screens');
  await page.setViewportSize({ width: 1440, height: 900 });
  await skipIntro(page);
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Desktop shortcuts' }).getByRole('button', { name: 'Terminal' }).click();
  await expect(page.getByRole('dialog', { name: 'Terminal' })).toBeVisible();
});

test('the landing carries the leave-a-note form with its honeypot hidden', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/');
  const form = page.getByRole('region', { name: 'Leave a note' }).getByRole('form', { name: 'Leave a note' });
  await expect(form.getByLabel('Message')).toHaveAttribute('required', '');
  await expect(form.locator('input[name="botcheck"]')).toBeHidden();
  await expect(form.locator('input[name="botcheck"]')).toHaveAttribute('tabindex', '-1');
});

test('the Now widget shows the employer logo at full tile size', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/');
  const logo = page.getByRole('region', { name: 'Now' }).getByRole('img', { name: 'Hyderabad City Police, IT Cell' });
  await expect(logo).toBeVisible();
  await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const box = await logo.boundingBox();
  expect(box!.width).toBeGreaterThan(30);
});
