/**
 * Captures the workspace at 1440x900 and 390x844 into test-artifacts/.
 * Usage: npm run screenshot -- [label] [appId ...] [--theme=<id>]
 * Expects `npm run preview` (or dev) to be serving on SCREENSHOT_URL (default http://localhost:5173).
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const baseUrl = process.env.SCREENSHOT_URL ?? 'http://localhost:5173/';
const args = process.argv.slice(2);
const theme = args.find((a) => a.startsWith('--theme='))?.split('=')[1];
const [label = 'desktop', ...appIds] = args.filter((a) => !a.startsWith('--'));

const viewports = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '390x844', width: 390, height: 844 },
];

mkdirSync('test-artifacts', { recursive: true });
const browser = await chromium.launch();
for (const viewport of viewports) {
  const page = await browser.newPage({ viewport });
  await page.addInitScript((t) => {
    window.localStorage.setItem('vk-tour-dismissed', '1');
    window.sessionStorage.setItem('vk-entrance-played', '1');
    if (t) window.localStorage.setItem('vk-theme', t);
  }, theme ?? null);
  await page.goto(baseUrl);
  await page.waitForLoadState('networkidle');
  for (const appId of appIds) {
    await page.evaluate((id) => (window.location.hash = `#/app/${id}`), appId);
    await page.waitForTimeout(600);
  }
  const path = `test-artifacts/${label}-${viewport.name}.png`;
  await page.screenshot({ path });
  process.stdout.write(`${path}\n`);
  await page.close();
}
await browser.close();
