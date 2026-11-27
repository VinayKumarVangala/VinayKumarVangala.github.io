import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Reads each [data-theme] block of globals.css so the test checks the real tokens. */
const css = readFileSync(join(process.cwd(), 'src', 'styles', 'globals.css'), 'utf-8');

const themeTokens = (theme: string) => {
  const block = css.match(new RegExp(`\\[data-theme='${theme}'\\]\\s*\\{([^}]*)\\}`))?.[1] ?? '';
  return Object.fromEntries(Array.from(block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g), (m) => [m[1], m[2]]));
};

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const AA_TEXT = 4.5;
const AA_LARGE_OR_UI = 3;

describe.each(['obsidian', 'mist', 'neon', 'classic'])('%s theme contrast (WCAG AA)', (theme) => {
  const t = themeTokens(theme);

  it('defines every colour token', () => {
    for (const key of ['color-background', 'color-surface', 'color-surface-raised', 'color-primary-text', 'color-secondary-text', 'color-muted-text', 'color-accent', 'color-accent-contrast', 'color-border']) {
      expect(t[key], key).toMatch(/^#/);
    }
  });

  for (const text of ['color-primary-text', 'color-secondary-text', 'color-muted-text']) {
    for (const bg of ['color-background', 'color-background-elevated', 'color-surface', 'color-surface-raised']) {
      it(`${text} on ${bg} is at least ${AA_TEXT}:1`, () => {
        expect(contrast(t[text], t[bg])).toBeGreaterThanOrEqual(AA_TEXT);
      });
    }
  }

  it('text on the accent (primary buttons) is at least 4.5:1', () => {
    expect(contrast(t['color-accent-contrast'], t['color-accent'])).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('accent as text or focus ring on surfaces is at least 3:1', () => {
    for (const bg of ['color-background', 'color-surface']) expect(contrast(t['color-accent'], t[bg])).toBeGreaterThanOrEqual(AA_LARGE_OR_UI);
  });

  it('error text on the surface is at least 4.5:1', () => {
    expect(contrast(t['color-error'], t['color-surface'])).toBeGreaterThanOrEqual(AA_TEXT);
  });
});
