import { describe, it, expect } from 'vitest';
import { allApps, apps, appById, findApp } from './registry';

describe('app registry', () => {
  it('lists the 11 dock apps in plan order', () => {
    expect(allApps.map((a) => a.id)).toEqual([
      'about',
      'experience',
      'projects',
      'open-source',
      'dsa',
      'stack',
      'blog',
      'terminal',
      'resume',
      'contact',
      'settings',
    ]);
  });

  it('has every screen built and on the dock', () => {
    expect(allApps.filter((a) => !a.enabled)).toEqual([]);
    expect(appById.size).toBe(11);
  });

  it('has no removed apps', () => {
    for (const removed of ['home', 'knowledge-base', 'engineering-lab']) {
      expect(allApps.some((a) => a.id === removed)).toBe(false);
    }
  });

  it('every enabled app can be loaded', () => {
    expect(apps.every((a) => typeof a.lazy === 'function')).toBe(true);
  });

  it('resolves aliases', () => {
    expect(findApp('cv')?.id).toBe('resume');
    expect(findApp('Open Source')?.id).toBe('open-source');
    expect(findApp('posts')?.id).toBe('blog');
    expect(findApp('skills')?.id).toBe('stack');
  });
});
