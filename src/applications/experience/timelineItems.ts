import { work } from '@/data/work';
import { communityRoles } from '@/data/community';
import type { OrgSlug } from '@/data/org-logos';
import { parseYearMonth } from '@/lib/dates';

export type ExperienceFilter = 'all' | 'work' | 'community';

export interface TimelineItem {
  id: string;
  role: string;
  organization: string;
  orgSlug: OrgSlug;
  typeLabel: string;
  start?: string;
  end?: string;
  current: boolean;
  bullets: string[];
  /** Which filters show this item besides 'all'. */
  groups: Exclude<ExperienceFilter, 'all'>[];
}

const byStartDescending = (a: TimelineItem, b: TimelineItem) => {
  if (!a.start || !b.start) return a.start ? -1 : b.start ? 1 : 0;
  const pa = parseYearMonth(a.start);
  const pb = parseYearMonth(b.start);
  return pb.year * 12 + pb.month - (pa.year * 12 + pa.month);
};

export const timelineItems: TimelineItem[] = [
  ...work.map(
    (entry): TimelineItem => ({
      id: entry.id,
      role: entry.role,
      organization: entry.organization,
      orgSlug: entry.orgSlug,
      typeLabel: entry.type,
      start: entry.start,
      end: entry.end,
      current: !entry.end,
      bullets: entry.bullets,
      groups: entry.type === 'Community' ? ['work', 'community'] : ['work'],
    }),
  ),
  ...communityRoles.map(
    (role): TimelineItem => ({
      id: role.id,
      role: role.role,
      organization: role.organization,
      orgSlug: role.orgSlug,
      typeLabel: role.type,
      start: role.start,
      end: role.end,
      current: false,
      bullets: [],
      groups: ['community'],
    }),
  ),
].sort(byStartDescending);

export const filterItems = (filter: ExperienceFilter) =>
  filter === 'all' ? timelineItems : timelineItems.filter((item) => item.groups.includes(filter));

export const timelineNodeId = (id: string) => `experience-node-${id}`;
