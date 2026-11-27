import { describe, it, expect } from 'vitest';
import { projects } from '@/data/projects';
import { groupByLayer, technologyLayer } from '@/data/stack-layers';
import { matchesQuery, projectViews, summarise } from './projectModel';
import { matchRepo } from '@/lib/repoMatch';

const repo = (id: string) => ({ id, repoUrl: `https://github.com/VinayKumarVangala/${id}`, stars: 0, language: null, updatedAt: '' });

describe('projects model', () => {
  it('classifies every technology in every project stack', () => {
    const unclassified = projects.flatMap((p) => p.stack).filter((tech) => !technologyLayer[tech]);
    expect(unclassified).toEqual([]);
  });

  it('groups a stack in layer order and skips empty layers', () => {
    const { layers } = groupByLayer(['Python', 'OpenCV', 'AWS (IAM, EC2, S3)', 'Flask']);
    expect(layers.map((l) => l.layer)).toEqual(['API and backend', 'AI/ML', 'Infra and DevOps']);
    expect(layers[0].items).toEqual(['Python', 'Flask']);
  });

  it('matches repositories by name regardless of case and punctuation', () => {
    const repos = [repo('Jeevan-Setu'), repo('Scout.io'), repo('unrelated')];
    expect(matchRepo({ id: 'jeevan-setu', name: 'Jeevan Setu' }, repos)?.id).toBe('Jeevan-Setu');
    expect(matchRepo({ id: 'scout-io', name: 'Scout.io' }, repos)?.id).toBe('Scout.io');
    expect(matchRepo({ id: 'gatekeeper', name: 'Gatekeeper' }, repos)).toBeUndefined();
    expect(matchRepo({ id: 'x', name: 'X', repo: 'unrelated' }, repos)?.id).toBe('unrelated');
  });

  it('summarises with the first sentence of the first bullet', () => {
    expect(summarise('Built a thing. Then another.')).toBe('Built a thing.');
    expect(projectViews[0].summary).toBe(
      'Built a face recognition attendance system integrated with AWS for secure cloud-based verification.',
    );
  });

  it('searches names, bullets and stack', () => {
    const scout = projectViews.find((p) => p.id === 'scout-io')!;
    expect(matchesQuery(scout, 'redis')).toBe(true);
    expect(matchesQuery(scout, 'aes-256')).toBe(true);
    expect(matchesQuery(scout, 'leaflet')).toBe(false);
  });
});
