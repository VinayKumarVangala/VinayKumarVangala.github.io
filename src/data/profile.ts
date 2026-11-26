/* Curated profile data — sourced from Vangala Vinay Kumar.docx (Verified) */
import type { Profile } from '@/types';

export const profile: Profile = {
  name: 'Vinay Kumar Vangala',
  email: 'vinaykumarvangala05@gmail.com',
  headline: 'Backend Engineering · Systems · Cloud · DevOps · AI/ML · Open Source',
  introduction:
    'Building systems, exploring infrastructure, and contributing to open technology.',
  avatar: '/media/C3.jpg',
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
  availability: {
    enabled: true,
    status: 'online', /* mock online status as configured by owner */
  },
};

export const leadershipAndCommunity = [
  {
    role: 'Vice President',
    organization: 'Cloud Community Club (C³)',
    type: 'Leadership' as const,
    logo: '/media/C3.jpg',
    verification: 'Verified' as const,
  },
  {
    role: 'Technical Team Member',
    organization: 'Student Developers Community (SDC)',
    type: 'Community' as const,
    logo: '/media/SDC.jpg',
    verification: 'Verified' as const,
  },
  {
    role: 'Public Relations Head',
    organization: 'Student Alumni Relations Cell (SARC)',
    type: 'Leadership' as const,
    logo: '/media/SARC.jpg',
    verification: 'Verified' as const,
  },
];
