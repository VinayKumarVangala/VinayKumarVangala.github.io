import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.goto('#/app/about');
});

test('shows the objective verbatim, education and focus areas, and nothing invented', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'About' });
  await expect(win.getByText('Motivated student with a strong interest in applying my technical skills to real-world challenges.', { exact: false })).toBeVisible();
  await expect(win.getByRole('tab')).toHaveCount(3);
  await expect(win.getByText('Distributed systems')).toBeVisible();
  for (const removed of ['Engineering philosophy', 'Current learning', 'Community participation', 'Public Relations Head']) {
    await expect(win.getByText(removed)).toHaveCount(0);
  }
});

test('the education stepper is keyboard operable', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'About' });
  const btech = win.getByRole('tab', { name: /B\.Tech/ });
  await expect(btech).toHaveAttribute('aria-selected', 'true');
  await expect(win.getByRole('tabpanel')).toContainText('Sreenidhi Institute of Science and Technology');
  await btech.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(win.getByRole('tab', { name: /Diploma/ })).toHaveAttribute('aria-selected', 'true');
  await expect(win.getByRole('tabpanel')).toContainText('Government Institute of Electronics');
});

test('shows the profile photo with the name and current role', async ({ page }) => {
  const win = page.getByRole('dialog', { name: 'About' });
  const photo = win.getByRole('img', { name: 'Vinay Kumar Vangala' });
  await expect(photo).toBeVisible();
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
  await expect(win.getByText('Software Engineer Intern, IT Systems and Automation', { exact: true })).toBeVisible();
});

test('on desktop the card stays fixed while the right column scrolls', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'single column on phones');
  const win = page.getByRole('dialog', { name: 'About' });
  const card = win.getByRole('heading', { name: 'Vinay Kumar Vangala', level: 2 });
  const objective = win.locator('figure').first();
  const scroller = objective.locator('xpath=..');
  // Let the window's opening animation finish before taking the reference position.
  let before = await card.boundingBox();
  await expect
    .poll(async () => {
      const now = await card.boundingBox();
      const settled = JSON.stringify(now) === JSON.stringify(before);
      before = now;
      return settled;
    })
    .toBe(true);
  const scrolled = await scroller.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
    return { top: el.scrollTop, overflowY: getComputedStyle(el).overflowY };
  });
  expect(scrolled.overflowY).toBe('auto');
  expect(scrolled.top).toBeGreaterThan(0);
  expect(await card.boundingBox()).toEqual(before);
});
