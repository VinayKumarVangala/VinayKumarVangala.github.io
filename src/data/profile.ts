/* Curated profile data — sourced from Vangala Vinay Kumar.docx (Verified) */
import type { Profile } from '@/types';

export const profile: Profile = {
  name: 'Vinay Kumar Vangala',
  email: 'vinaykumarvangala05@gmail.com',
  headline: 'Backend Engineering · Systems · Cloud · DevOps · AI/ML · Open Source',
  introduction:
    'Building systems, exploring infrastructure, and contributing to open technology.',
  // TODO(owner): profile photo at public/media/profile.jpg; About shows a monogram until then.
  avatar: undefined,
  socialLinks: [
    {
      label: 'GitHub',
      url: 'https://github.com/VinayKumarVangala',
      icon: 'github',
    },
    {
      label: 'LinkedIn',
      url: 'https://linkedin.com/in/vinay-kumar-vangala',
      icon: 'linkedin',
    },
    {
      label: 'Email',
      url: 'mailto:vinaykumarvangala05@gmail.com',
      icon: 'mail',
    },
  ],
  techInterests: [
    'Linux & open-source ecosystems',
    'Backend engineering',
    'Cloud & infrastructure',
    'DevOps & automation',
    'AI/ML engineering',
    'Distributed systems',
    'Cybersecurity',
  ],
};
