import type { OrgSlug } from './org-logos';

export type CertificationGroup =
  | 'Cloud & DevOps'
  | 'Artificial Intelligence & Machine Learning'
  | 'Databases & Cybersecurity'
  | 'Programming & Development';

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issuerSlug: OrgSlug;
  group: CertificationGroup;
  // TODO(owner): verification URLs; "Verify" links appear only when set.
  url?: string;
}

export const certificationGroups: CertificationGroup[] = [
  'Cloud & DevOps',
  'Artificial Intelligence & Machine Learning',
  'Databases & Cybersecurity',
  'Programming & Development',
];

export const certifications: Certification[] = [
  { id: 'aws-cloud-quest', title: 'AWS Cloud Quest: Cloud Practitioner', issuer: 'Amazon Web Services', issuerSlug: 'aws', group: 'Cloud & DevOps' },
  { id: 'oci-data-science', title: 'Oracle Cloud Infrastructure 2024 Data Science Certified Associate', issuer: 'Oracle', issuerSlug: 'oracle', group: 'Cloud & DevOps' },
  { id: 'gfg-cloud-bootcamp', title: 'Cloud Bootcamp', issuer: 'GeeksforGeeks', issuerSlug: 'geeksforgeeks', group: 'Cloud & DevOps' },
  { id: 'ibm-serverless', title: 'Deploy a Serverless App for Image Processing', issuer: 'Cognitive Class (IBM)', issuerSlug: 'ibm', group: 'Cloud & DevOps' },
  { id: 'gc-big-data-ml', title: 'Google Cloud Big Data and Machine Learning Fundamentals', issuer: 'Google Cloud', issuerSlug: 'google-cloud', group: 'Artificial Intelligence & Machine Learning' },
  { id: 'gc-vertex-prompt', title: 'Prompt Design with Vertex AI', issuer: 'Google Cloud', issuerSlug: 'google-cloud', group: 'Artificial Intelligence & Machine Learning' },
  { id: 'gc-gemini-streamlit', title: 'Develop GenAI Apps with Gemini and Streamlit', issuer: 'Google Cloud', issuerSlug: 'google-cloud', group: 'Artificial Intelligence & Machine Learning' },
  { id: 'gc-gemini-imagen', title: 'Build Real World AI Applications with Gemini and Imagen', issuer: 'Google Cloud', issuerSlug: 'google-cloud', group: 'Artificial Intelligence & Machine Learning' },
  { id: 'google-cybersecurity', title: 'Foundations of Cybersecurity', issuer: 'Google', issuerSlug: 'google', group: 'Databases & Cybersecurity' },
  { id: 'thm-advent-of-cyber', title: 'Advent of Cyber', issuer: 'TryHackMe', issuerSlug: 'tryhackme', group: 'Databases & Cybersecurity' },
  { id: 'thm-pre-security', title: 'Pre Security', issuer: 'TryHackMe', issuerSlug: 'tryhackme', group: 'Databases & Cybersecurity' },
  { id: 'coursera-sql', title: 'Understanding Basics of SQL', issuer: 'Coursera', issuerSlug: 'coursera', group: 'Databases & Cybersecurity' },
  { id: 'google-python', title: 'Crash Course on Python', issuer: 'Google', issuerSlug: 'google', group: 'Programming & Development' },
  { id: 'udemy-html-js', title: 'HTML, JavaScript and Bootstrap', issuer: 'Udemy', issuerSlug: 'udemy', group: 'Programming & Development' },
  { id: 'letsupgrade-dsa-java', title: 'DSA with Java', issuer: 'LetsUpgrade', issuerSlug: 'letsupgrade', group: 'Programming & Development' },
];
