/** The seven resume projects. Bullets and stacks are verbatim from the resume. */
export interface ProjectEntry {
  id: string;
  name: string;
  /** Parenthetical subtitle from the resume, when present. */
  subtitle?: string;
  bullets: string[];
  stack: string[];
  category: string[];
  inProgress?: boolean;
  /** Deployed demo, for example a Hugging Face Space. */
  demoUrl?: string;
  /** GitHub repository name, when it differs from the project name. */
  repo?: string;
}

export const projects: ProjectEntry[] = [
  {
    id: 'facial-attendance',
    name: 'Facial Attendance System',
    bullets: [
      'Built a face recognition attendance system integrated with AWS for secure cloud-based verification.',
      'Enhanced recognition accuracy and retrieval time by optimizing OpenCV preprocessing and AWS S3 storage access.',
    ],
    stack: ['Python', 'OpenCV', 'AWS (IAM, EC2, S3)', 'Flask'],
    category: ['AI/ML', 'Cloud'],
    repo: 'FacialAttendance_AWS',
  },
  {
    id: 'remote-desktop-controller',
    name: 'Remote Desktop Controller and File Transfer',
    bullets: [
      'Developed a real-time web app for remote desktop control and peer-to-peer file transfer.',
      'Improved connection stability and concurrent user handling through optimized socket event management.',
    ],
    stack: ['Node.js', 'Express.js', 'WebRTC', 'WebSocket', 'ReactJS', 'Python'],
    category: ['Web', 'Networking'],
  },
  {
    id: 'corpus-collection-engine',
    name: 'Corpus Collection Engine',
    subtitle: 'AI-Powered Streamlit Application',
    bullets: [
      'Built an open-source Streamlit app for multilingual, community-driven corpus collection.',
      'Delivered MVP within 1 week; integrated multilingual support and real-time contribution metrics for corpus building.',
    ],
    stack: ['Streamlit', 'Python', 'SQLite', 'JSON', 'Hugging Face NLP Models', 'Hugging Face Spaces'],
    category: ['AI/ML', 'Open Source'],
    // TODO(owner): Hugging Face Space URL.
  },
  {
    id: 'jeevan-setu',
    name: 'Jeevan Setu',
    bullets: [
      'Built an AI emergency response system for real-time coordination between ambulance, hospital, and traffic authorities.',
      'Developed intelligent routing and dynamic rerouting using map APIs and traffic-aware optimization.',
    ],
    stack: ['Node.js', 'FastAPI', 'PostgreSQL', 'Supabase', 'Leaflet', 'Zustand', 'Socket.io'],
    category: ['Backend', 'Web'],
  },
  {
    id: 'setledger',
    name: 'setLedger',
    bullets: [
      'Developing an AI-powered business management suite for billing, inventory, and analytics.',
      'Architecting multiple interconnected modules for authentication, billing, AI-based stock prediction, and dashboard.',
    ],
    stack: ['ReactJS', 'Node.js', 'Express', 'MongoDB', 'Flask', 'TensorFlow', 'Firebase', 'Chart.js', 'NLP Models'],
    category: ['AI/ML', 'Web'],
    inProgress: true,
  },
  {
    id: 'scout-io',
    name: 'Scout.io',
    bullets: [
      'Built a pluggable AI chatbot system that can be embedded into web applications with multi-tenant data isolation.',
      'Implemented AES-256 encryption for protecting tenant data and ensuring secure communication.',
    ],
    stack: ['Node.js', 'Express.js', 'MongoDB', 'Redis', 'TypeScript', 'AES-256 Encryption'],
    category: ['AI/ML', 'Security'],
  },
  {
    id: 'gatekeeper',
    name: 'Gatekeeper',
    bullets: [
      'Developed a simulated environment where an AI agent learns to defend web services against DDoS attacks.',
      'Deployed and evaluated models using Hugging Face Spaces with containerized environments.',
    ],
    stack: ['Python', 'OpenEnv', 'Hugging Face Spaces', 'Pydantic', 'NumPy', 'Pandas', 'Docker', 'OpenAI API'],
    category: ['AI/ML', 'Security'],
    // TODO(owner): Hugging Face Space URL.
  },
];
