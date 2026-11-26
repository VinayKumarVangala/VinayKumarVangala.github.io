/* Featured project configuration — all projects from the resume are featured.
   Owner-controlled overrides: featured status, display order, custom title/description/category. */

export const featuredProjects = [
  {
    id: 'facial-attendance',
    featured: true,
    displayOrder: 1,
    customTitle: 'Facial Attendance System',
    customDescription:
      'Face recognition attendance system integrated with AWS for secure cloud-based verification. Optimized OpenCV preprocessing and AWS S3 storage access.',
    category: ['AI/ML', 'Cloud'],
  },
  {
    id: 'remote-desktop-controller',
    featured: true,
    displayOrder: 2,
    customTitle: 'Remote Desktop Controller and File Transfer',
    customDescription:
      'Real-time web app for remote desktop control and peer-to-peer file transfer. Improved connection stability and concurrent user handling through optimized socket event management.',
    category: ['Developer Tools', 'Networking'],
  },
  {
    id: 'corpus-collection-engine',
    featured: true,
    displayOrder: 3,
    customTitle: 'Corpus Collection Engine',
    customDescription:
      'Open-source Streamlit app for multilingual, community-driven corpus collection. Delivered MVP within 1 week with multilingual support and real-time contribution metrics.',
    category: ['AI/ML', 'Open Source', 'Web Applications'],
  },
  {
    id: 'jeevan-setu',
    featured: true,
    displayOrder: 4,
    customTitle: 'Jeevan Setu',
    customDescription:
      'AI emergency response system for real-time coordination between ambulance, hospital, and traffic authorities. Intelligent routing and dynamic rerouting using map APIs and traffic-aware optimization.',
    category: ['Backend', 'Web Applications'],
  },
  {
    id: 'setledger',
    featured: true,
    displayOrder: 5,
    customTitle: 'setLedger',
    customDescription:
      'AI-powered business management suite for billing, inventory, and analytics. Architecting interconnected modules for authentication, billing, AI-based stock prediction, and dashboard.',
    category: ['AI/ML', 'Web Applications'],
  },
  {
    id: 'scout-io',
    featured: true,
    displayOrder: 6,
    customTitle: 'Scout.io',
    customDescription:
      'Pluggable AI chatbot system embeddable into web applications with multi-tenant data isolation. AES-256 encryption for protecting tenant data and secure communication.',
    category: ['AI/ML', 'Cybersecurity', 'Developer Tools'],
  },
  {
    id: 'gatekeeper',
    featured: true,
    displayOrder: 7,
    customTitle: 'Gatekeeper',
    customDescription:
      'Simulated environment where an AI agent learns to defend web services against DDoS attacks. Deployed and evaluated using Hugging Face Spaces with containerized environments.',
    category: ['AI/ML', 'Cybersecurity', 'DevOps'],
  },
] as const;

export const allProjectIds = featuredProjects.map((p) => p.id);
