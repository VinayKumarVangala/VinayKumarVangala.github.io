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
  /** Public verification link; the card opens it. */
  url?: string;
}

export const certificationGroups: CertificationGroup[] = [
  'Cloud & DevOps',
  'Artificial Intelligence & Machine Learning',
  'Databases & Cybersecurity',
  'Programming & Development',
];

export const certifications: Certification[] = [
  { id: 'aws-cloud-quest', title: 'AWS Cloud Quest: Cloud Practitioner', issuer: 'Amazon Web Services', issuerSlug: 'aws', group: 'Cloud & DevOps', url: 'https://www.credly.com/earner/earned/badge/a6a38c6e-b7fe-400d-a4ef-80b56c5b5d1a' },
  { id: 'oci-data-science', title: 'Oracle Cloud Infrastructure 2024 Data Science Certified Associate', issuer: 'Oracle', issuerSlug: 'oracle', group: 'Cloud & DevOps', url: 'https://catalog-education.oracle.com/ords/certview/sharebadge_m?id=F0451B709DA966167687611B8118564B9DFD7704EBC88A785F96F7DE9941404A' },
  { id: 'gfg-cloud-bootcamp', title: 'Cloud Bootcamp', issuer: 'GeeksforGeeks', issuerSlug: 'geeksforgeeks', group: 'Cloud & DevOps', url: 'https://media.geeksforgeeks.org/courses/certificates/325a7d177a7b69a3dfe2ed69f240265b.pdf' },
  { id: 'ibm-serverless', title: 'Deploy a Serverless App for Image Processing', issuer: 'Cognitive Class (IBM)', issuerSlug: 'ibm', group: 'Cloud & DevOps', url: 'https://courses.cognitiveclass.ai/certificates/5dfa3a62de7146d093a276303f63525b' },
  { id: 'gc-big-data-ml', title: 'Google Cloud Big Data and Machine Learning Fundamentals', issuer: 'Google Cloud', issuerSlug: 'google-cloud', group: 'Artificial Intelligence & Machine Learning', url: 'https://coursera.org/share/5ae6c1509ccc9d170944b28beb2e05ba' },
  { id: 'gc-vertex-prompt', title: 'Prompt Design with Vertex AI', issuer: 'Google Cloud', issuerSlug: 'google-cloud', group: 'Artificial Intelligence & Machine Learning', url: 'https://www.skills.google/public_profiles/141c2036-a032-4561-91bf-bf30d9907eed/badges/15804914' },
  { id: 'gc-gemini-streamlit', title: 'Develop GenAI Apps with Gemini and Streamlit', issuer: 'Google Cloud', issuerSlug: 'google-cloud', group: 'Artificial Intelligence & Machine Learning', url: 'https://www.skills.google/public_profiles/141c2036-a032-4561-91bf-bf30d9907eed/badges/15919322' },
  { id: 'gc-gemini-imagen', title: 'Build Real World AI Applications with Gemini and Imagen', issuer: 'Google Cloud', issuerSlug: 'google-cloud', group: 'Artificial Intelligence & Machine Learning', url: 'https://www.skills.google/public_profiles/141c2036-a032-4561-91bf-bf30d9907eed/badges/15830396' },
  { id: 'google-cybersecurity', title: 'Foundations of Cybersecurity', issuer: 'Google', issuerSlug: 'google', group: 'Databases & Cybersecurity', url: 'https://www.coursera.org/account/accomplishments/verify/MSJ49W4CH8NH' },
  { id: 'thm-advent-of-cyber', title: 'Advent of Cyber', issuer: 'TryHackMe', issuerSlug: 'tryhackme', group: 'Databases & Cybersecurity', url: 'https://tryhackme-certificates.s3-eu-west-1.amazonaws.com/THM-CEMRT78UOH.pdf' },
  { id: 'thm-pre-security', title: 'Pre Security', issuer: 'TryHackMe', issuerSlug: 'tryhackme', group: 'Databases & Cybersecurity', url: 'https://tryhackme-certificates.s3-eu-west-1.amazonaws.com/THM-MYVBL5SN86.pdf' },
  { id: 'coursera-sql', title: 'Understanding Basics of SQL', issuer: 'Coursera', issuerSlug: 'coursera', group: 'Databases & Cybersecurity', url: 'https://www.coursera.org/account/accomplishments/verify/8JTPB8ELTCRS' },
  { id: 'google-python', title: 'Crash Course on Python', issuer: 'Google', issuerSlug: 'google', group: 'Programming & Development', url: 'https://www.coursera.org/account/accomplishments/verify/ZJ104QQDEUV6' },
  { id: 'udemy-html-js', title: 'HTML, JavaScript and Bootstrap', issuer: 'Udemy', issuerSlug: 'udemy', group: 'Programming & Development', url: 'https://www.udemy.com/certificate/UC-52de06c7-9243-4102-8bfa-e613b5cc22a5/' },
  { id: 'letsupgrade-dsa-java', title: 'DSA with Java', issuer: 'LetsUpgrade', issuerSlug: 'letsupgrade', group: 'Programming & Development', url: 'https://verify.letsupgrade.in/certificate/LUEDSAMAY125900' },
  { id: 'aws-academy-data-engineering', title: 'AWS Academy Graduate - Data Engineering - Training Badge', issuer: 'Amazon Web Services', issuerSlug: 'aws', group: 'Cloud & DevOps', url: 'https://www.credly.com/badges/095ba0f5-0c05-45ec-8c5f-c0411fcad4ff/print' },
  { id: 'gc-adk-agents', title: 'Engineer AI Agents with Agent Development Kit (ADK)', issuer: 'Google Cloud', issuerSlug: 'google-cloud', group: 'Artificial Intelligence & Machine Learning', url: 'https://www.credly.com/earner/earned/badge/e768118e-fa15-4635-badc-b1c4aaf6906f' },
  { id: 'gc-multimodal-rag', title: 'Inspect Rich Documents with Gemini Multimodality and Multimodal RAG Skill Badge', issuer: 'Google Cloud', issuerSlug: 'google-cloud', group: 'Artificial Intelligence & Machine Learning', url: 'https://www.credly.com/earner/earned/badge/c4b04ce2-2050-4d95-b733-9b97528b18d8' },
];
