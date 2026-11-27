import type { OrgSlug } from './org-logos';

/** Owner-confirmed student community roles. */
export interface CommunityRole {
  id: string;
  role: string;
  organization: string;
  /** Short name for chips, e.g. 'C³'. */
  shortName: string;
  orgSlug: OrgSlug;
  type: 'Leadership' | 'Community';
  // TODO(owner): start and end months for each role are not in the resume.
  start?: string;
  end?: string;
}

export const communityRoles: CommunityRole[] = [
  {
    id: 'c3',
    role: 'Vice President',
    organization: 'Cloud Community Club (C³)',
    shortName: 'C³',
    orgSlug: 'c3',
    type: 'Leadership',
  },
  {
    id: 'sdc',
    role: 'Technical Team Member',
    organization: 'Student Developers Community (SDC)',
    shortName: 'SDC',
    orgSlug: 'sdc',
    type: 'Community',
  },
  {
    id: 'sarc',
    role: 'Public Relations Head',
    organization: 'Student Alumni Relations Cell (SARC)',
    shortName: 'SARC',
    orgSlug: 'sarc',
    type: 'Leadership',
  },
];
