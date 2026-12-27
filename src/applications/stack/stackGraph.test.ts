import { describe, it, expect } from 'vitest';
import { projects } from '@/data/projects';
import { buildStackGraph, canonicalTech, projectsUsing } from './stackGraph';

describe('stack graph', () => {
  const { nodes, links } = buildStackGraph();

  it('has one node per project and one per distinct technology', () => {
    expect(nodes.filter((n) => n.kind === 'project')).toHaveLength(projects.length);
    const distinct = new Set(projects.flatMap((p) => p.stack.map(canonicalTech)));
    expect(nodes.filter((n) => n.kind === 'tech')).toHaveLength(distinct.size);
  });

  it('derives every link from a project stack line', () => {
    for (const link of links) {
      const project = projects.find((p) => `project:${p.id}` === link.source)!;
      expect(project.stack.map((t) => `tech:${canonicalTech(t)}`)).toContain(link.target);
    }
  });

  it('merges naming variants into one node', () => {
    const express = nodes.find((n) => n.id === 'tech:Express.js');
    expect(express?.kind === 'tech' && express.projectIds.length).toBe(projects.filter((p) => p.stack.some((t) => canonicalTech(t) === 'Express.js')).length);
    expect(nodes.some((n) => n.id === 'tech:Express')).toBe(false);
  });

  it('links resume skills to the projects that use them', () => {
    expect(projectsUsing('Python').map((p) => p.id)).toEqual(
      expect.arrayContaining(['scout-io', 'corpus-collection-engine', 'gatekeeper']),
    );
    expect(projectsUsing('PostgreSQL').map((p) => p.id)).toEqual(['ezcart', 'scout-io', 'svams', 'jeevan-setu']);
    expect(projectsUsing('YARA Rules')).toEqual([]);
  });
});
