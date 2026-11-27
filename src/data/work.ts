import type { OrgSlug } from './org-logos';

export type WorkType = 'Employment' | 'Internship' | 'Training' | 'Community';

/** Bullets are verbatim from the resume. Months are 'YYYY-MM'; no end means present. */
export interface WorkEntry {
  id: string;
  role: string;
  organization: string;
  orgSlug: OrgSlug;
  type: WorkType;
  start: string;
  end?: string;
  bullets: string[];
}

export const work: WorkEntry[] = [
  {
    id: 'hyderabad-city-police',
    role: 'Technical Engineer',
    organization: 'Hyderabad City Police, IT Cell',
    orgSlug: 'hcp-it-cell',
    type: 'Employment',
    start: '2026-09',
    bullets: [
      'Developed software solutions to automate field operations and digitize manual workflows.',
      'Built, maintained, and secured IT infrastructure supporting applications across Telangana State Police (TSP), Hyderabad City Police (HCP), and Hyderabad City Security Council (HCSC).',
      'Supported application infrastructure operations, troubleshooting, and maintenance to ensure service reliability and operational continuity.',
    ],
  },
  {
    id: 'medapati-technologies',
    role: 'Infrastructure & Systems Engineering Intern',
    organization: 'Medapati Technologies Pvt. Ltd.',
    orgSlug: 'medapati',
    type: 'Internship',
    start: '2026-06',
    end: '2026-09',
    bullets: [
      'Worked on microservices-based distributed systems, event-driven communication, service integration, and testing across cloud reliability workflows.',
      'Contributed to database migration workflows, schema versioning, rollback strategies, and automated migration execution using CI/CD pipelines.',
      'Worked on incident detection, event correlation, and recovery workflows involving telemetry collection, log analysis, state restoration, and event replay using NATS-based communication.',
    ],
  },
  {
    id: 'swecha-telangana',
    role: 'Community and Open-Source Contributor',
    organization: 'Swecha Telangana',
    orgSlug: 'swecha',
    type: 'Community',
    start: '2025-08',
    bullets: [
      'Collaborating on Linux and open-source projects focused on real-world use cases.',
      'Practicing software lifecycle management, CI/CD pipelines, and version control with Git.',
      'Contributing to modular backend service structures and secure API designs.',
    ],
  },
  {
    id: 'viswam-ai',
    role: 'AI and DevOps Tech Lead',
    organization: 'VISWAM.ai',
    orgSlug: 'viswam-ai',
    type: 'Employment',
    start: '2025-05',
    end: '2025-07',
    bullets: [
      'Led backend integration for AI models using Python and Flask-based APIs.',
      'Trained and fine-tuned transformer models (BERT, GPT) for Indic languages.',
      'Coordinated with cross-functional teams to deploy models on cloud infrastructure.',
      'Mentored junior developers in model deployment and service orchestration.',
    ],
  },
  {
    id: 'sv-global-services',
    role: 'Trainee',
    organization: 'SV Global Services Pvt. Ltd.',
    orgSlug: 'sv-global',
    type: 'Training',
    start: '2024-05',
    end: '2024-11',
    bullets: [
      'Hands-on training in DevOps pipelines and cybersecurity practices.',
      'Gained practical exposure to AWS-based infrastructure and scalable service design.',
      'Worked on backend system monitoring and debugging in a cloud environment.',
    ],
  },
];

export const currentRole = work.find((entry) => !entry.end && entry.type === 'Employment') ?? work[0];
