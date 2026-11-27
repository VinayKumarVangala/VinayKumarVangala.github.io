import { profile, site } from './profile';
import { currentRole } from './work';

export const contact = {
  email: profile.email,
  /** Every profile link except email, in the order set in /admin. */
  profiles: profile.socialLinks.filter((l) => l.icon !== 'mail'),
  supportLine: site.contact.supportLine,
};

/** vCard 3.0 for the visitor's address book. No phone number, by design. */
export const buildVCard = () =>
  [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Vangala;Vinay Kumar;;;',
    'FN:Vinay Kumar Vangala',
    `TITLE:${currentRole.role}`,
    `EMAIL;TYPE=INTERNET:${contact.email}`,
    ...contact.profiles.map((l) => `URL;TYPE=${l.label}:${l.url}`),
    'ADR;TYPE=WORK:;;;Hyderabad;Telangana;;India',
    'END:VCARD',
  ].join('\r\n');
