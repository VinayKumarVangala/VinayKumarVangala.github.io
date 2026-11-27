import type { OrgSlug } from './org-logos';

/** Owner-confirmed student community roles. */
export interface CommunityRole {
  id: string;
  role: string;
  organization: string;
  orgSlug: OrgSlug;
  // TODO(owner): start and end months for each role are not in the resume.
  start?: string;
  end?: string;
}

export const communityRoles: CommunityRole[] = [
  {
    id: 'c3',
    role: 'Vice President',
    organization: 'Cloud Community Club (C³)',
    orgSlug: 'c3',
  },
  {
    id: 'sdc',
    role: 'Technical Team Member',
    organization: 'Student Developers Community (SDC)',
    orgSlug: 'sdc',
  },
  {
    id: 'sarc',
    role: 'Public Relations Head',
    organization: 'Student Alumni Relations Cell (SARC)',
    orgSlug: 'sarc',
  },
];
