import type { OrgSlug } from './org-logos';

/** Months are 'YYYY-MM'. The resume lists completion dates only. */
export interface EducationEntry {
  id: string;
  qualification: string;
  field?: string;
  institution: string;
  orgSlug: OrgSlug;
  location: string;
  end: string;
  status: 'completed' | 'in-progress';
  // TODO(owner): start years are not in the resume; add `start` when supplied.
  start?: string;
}

export const education: EducationEntry[] = [
  {
    id: 'icse',
    qualification: 'High School (ICSE)',
    institution: "St. Patrick's High School",
    orgSlug: 'st-patricks',
    location: 'Secunderabad, Telangana',
    end: '2022-05',
    status: 'completed',
  },
  {
    id: 'diploma',
    qualification: 'Diploma',
    field: 'Cloud Computing and Big Data',
    institution: 'Government Institute of Electronics',
    orgSlug: 'gie',
    location: 'Secunderabad, Telangana',
    end: '2025-04',
    status: 'completed',
  },
  {
    id: 'btech',
    qualification: 'Bachelor of Technology',
    field: 'Artificial Intelligence and Machine Learning (AIML)',
    institution: 'Sreenidhi Institute of Science and Technology',
    orgSlug: 'snist',
    location: 'Hyderabad, Telangana',
    end: '2028-05',
    status: 'in-progress',
  },
];
