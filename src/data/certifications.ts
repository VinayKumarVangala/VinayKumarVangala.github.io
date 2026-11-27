import certificationsJson from '../content/certifications.json';
import { CERTIFICATION_GROUPS, type Certification, type CertificationGroup } from '../content/schema';

export type { Certification, CertificationGroup } from '../content/schema';

export const certificationGroups: CertificationGroup[] = [...CERTIFICATION_GROUPS];

/** Edited in /admin (src/content/certifications.json). */
export const certifications = certificationsJson as Certification[];
