import logoFiles from '@/generated/org-logo-files.json';

export type OrgSlug =
  | 'hcp-it-cell'
  | 'medapati'
  | 'swecha'
  | 'viswam-ai'
  | 'sv-global'
  | 'c3'
  | 'sdc'
  | 'sarc'
  | 'snist'
  | 'gie'
  | 'st-patricks'
  | 'aws'
  | 'oracle'
  | 'google-cloud'
  | 'google'
  | 'tryhackme'
  | 'ibm'
  | 'geeksforgeeks'
  | 'coursera'
  | 'udemy'
  | 'letsupgrade';

export interface OrgInfo {
  name: string;
  /** Two characters shown on the placeholder tile until a logo file exists. */
  monogram: string;
}

export const orgs: Record<OrgSlug, OrgInfo> = {
  'hcp-it-cell': { name: 'Hyderabad City Police, IT Cell', monogram: 'HP' },
  medapati: { name: 'Medapati Technologies Pvt. Ltd.', monogram: 'MT' },
  swecha: { name: 'Swecha Telangana', monogram: 'SW' },
  'viswam-ai': { name: 'VISWAM.ai', monogram: 'VA' },
  'sv-global': { name: 'SV Global Services Pvt. Ltd.', monogram: 'SV' },
  c3: { name: 'Cloud Community Club (C³)', monogram: 'C3' },
  sdc: { name: 'Student Developers Community (SDC)', monogram: 'SD' },
  sarc: { name: 'Student Alumni Relations Cell (SARC)', monogram: 'SA' },
  snist: { name: 'Sreenidhi Institute of Science and Technology', monogram: 'SN' },
  gie: { name: 'Government Institute of Electronics', monogram: 'GI' },
  'st-patricks': { name: "St. Patrick's High School", monogram: 'SP' },
  aws: { name: 'Amazon Web Services', monogram: 'AW' },
  oracle: { name: 'Oracle', monogram: 'OR' },
  'google-cloud': { name: 'Google Cloud', monogram: 'GC' },
  google: { name: 'Google', monogram: 'GO' },
  tryhackme: { name: 'TryHackMe', monogram: 'TH' },
  ibm: { name: 'Cognitive Class (IBM)', monogram: 'IB' },
  geeksforgeeks: { name: 'GeeksforGeeks', monogram: 'GG' },
  coursera: { name: 'Coursera', monogram: 'CO' },
  udemy: { name: 'Udemy', monogram: 'UD' },
  letsupgrade: { name: 'LetsUpgrade', monogram: 'LU' },
};

const availableFiles = logoFiles as Partial<Record<string, string>>;

/** URL of the logo file in public/media/orgs/, or undefined when only the placeholder exists. */
export const orgLogoUrl = (slug: OrgSlug): string | undefined => {
  const file = availableFiles[slug];
  return file ? `${import.meta.env.BASE_URL}media/orgs/${file}` : undefined;
};
