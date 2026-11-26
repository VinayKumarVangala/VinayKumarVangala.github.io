import { describe, it, expect } from 'vitest';
import { featuredProjects, allProjectIds } from './featured-projects';

describe('Featured Projects', () => {
  it('all projects from resume are featured', () => {
    expect(featuredProjects.length).toBe(7);
    expect(featuredProjects.every((p) => p.featured)).toBe(true);
  });

  it('has display orders', () => {
    const orders = featuredProjects.map((p) => p.displayOrder);
    expect(orders).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('allProjectIds matches featured list', () => {
    expect(allProjectIds.length).toBe(7);
    expect(allProjectIds).toEqual(
      featuredProjects.map((p) => p.id)
    );
  });

  it('each has a custom title and description', () => {
    for (const p of featuredProjects) {
      expect(p.customTitle).toBeTruthy();
      expect(p.customDescription).toBeTruthy();
      expect(p.category.length).toBeGreaterThan(0);
    }
  });

  it('includes the 7 resume projects', () => {
    const ids = featuredProjects.map((p) => p.id);
    expect(ids).toContain('facial-attendance');
    expect(ids).toContain('remote-desktop-controller');
    expect(ids).toContain('corpus-collection-engine');
    expect(ids).toContain('jeevan-setu');
    expect(ids).toContain('setledger');
    expect(ids).toContain('scout-io');
    expect(ids).toContain('gatekeeper');
  });
});
