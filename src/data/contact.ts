import { profile, site } from './profile';

const link = (icon: string) => profile.socialLinks.find((l) => l.icon === icon)?.url ?? '';

export const contact = {
  email: profile.email,
  linkedin: link('linkedin'),
  github: link('github'),
  supportLine: site.contact.supportLine,
  subjects: ['Opportunity', 'Collaboration', 'Question'] as const,
};

export type ContactSubject = (typeof contact.subjects)[number];

/** vCard 3.0 for the visitor's address book. No phone number, by design. */
export const buildVCard = () =>
  [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Vangala;Vinay Kumar;;;',
    'FN:Vinay Kumar Vangala',
    'TITLE:Technical Engineer',
    `EMAIL;TYPE=INTERNET:${contact.email}`,
    `URL;TYPE=LinkedIn:${contact.linkedin}`,
    `URL;TYPE=GitHub:${contact.github}`,
    'ADR;TYPE=WORK:;;;Hyderabad;Telangana;;India',
    'END:VCARD',
  ].join('\r\n');

export const buildMailto = (subject: ContactSubject, message: string) => {
  const params = new URLSearchParams({ subject: `${subject}: hello from your portfolio`, body: message });
  return `mailto:${contact.email}?${params.toString().replace(/\+/g, '%20')}`;
};
