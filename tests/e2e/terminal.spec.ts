import { test, expect, type Page } from '@playwright/test';

const openTerminal = async (page: Page) => {
  await page.addInitScript(() => {
    window.sessionStorage.setItem('vk-entrance-played', '1');
    window.localStorage.setItem('vk-tour-dismissed', '1');
  });
  await page.goto('#/app/terminal');
  const win = page.getByRole('dialog', { name: 'Terminal' });
  await expect(win).toBeVisible();
  await page.getByLabel(/^Command input/).focus();
  return win;
};

const run = async (page: Page, command: string) => {
  await page.keyboard.type(command);
  await page.keyboard.press('Enter');
};

test('prompt reads vinay@workspace:~$ with no stray space', async ({ page }) => {
  const win = await openTerminal(page);
  await page.keyboard.press('Shift');
  const prompt = win.getByTestId('terminal-prompt');
  await expect(prompt).toContainText('vinay@workspace:~$');
  await expect(prompt).not.toContainText('vinay@workspace :');
  await expect(win.getByText('vinay@workspace: ~')).toBeVisible();
});

test('a session runs neofetch, ls, cat and reports a bad command', async ({ page }, testInfo) => {
  if (!testInfo.project.use.isMobile) await page.setViewportSize({ width: 1440, height: 900 });
  const win = await openTerminal(page);
  const log = win.getByRole('log', { name: 'Terminal output' });

  await run(page, 'neofetch');
  await expect(log.getByText('Role: Software Engineer Intern, IT Systems and Automation, Hyderabad City Police, IT Cell')).toBeVisible();

  await run(page, 'ls');
  await expect(log.getByText('certifications', { exact: true })).toBeVisible();

  await run(page, 'cat experience/hyderabad-city-police.txt');
  await expect(log.getByText('Developed software solutions to automate field operations and digitize manual workflows.', { exact: false })).toBeVisible();

  await run(page, 'foo');
  await expect(log.getByText('bash: foo: command not found')).toBeVisible();

  await page.screenshot({ path: `test-artifacts/p7-terminal-session-${testInfo.project.name}.png` });
});

test('cd changes the prompt and tab bar', async ({ page }) => {
  const win = await openTerminal(page);
  await run(page, 'cd projects');
  await expect(win.getByTestId('terminal-prompt')).toContainText('vinay@workspace:~/projects$');
  await expect(win.getByText('vinay@workspace: ~/projects')).toBeVisible();
});

test('history recalls the previous command and persists across reloads', async ({ page }) => {
  await openTerminal(page);
  await run(page, 'whoami');
  await page.keyboard.press('ArrowUp');
  await expect(page.getByLabel(/^Command input/)).toHaveValue('whoami');
  await page.reload();
  await page.getByLabel(/^Command input/).focus();
  await page.keyboard.press('ArrowUp');
  await expect(page.getByLabel(/^Command input/)).toHaveValue('whoami');
});

test('tab completes commands and paths', async ({ page }) => {
  await openTerminal(page);
  const input = page.getByLabel(/^Command input/);
  await page.keyboard.type('neo');
  await page.keyboard.press('Tab');
  await expect(input).toHaveValue('neofetch ');
  await input.fill('cat experience/hyd');
  await page.keyboard.press('Tab');
  await expect(input).toHaveValue('cat experience/hyderabad-city-police.txt ');
});

test('open launches another app', async ({ page }) => {
  await openTerminal(page);
  await run(page, 'open contact');
  await expect(page.getByRole('dialog', { name: 'Contact' })).toBeVisible();
});
