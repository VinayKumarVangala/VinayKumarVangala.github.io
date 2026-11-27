/** Technical skills, grouped as on the resume. No levels or ratings. */
export interface SkillGroup {
  id: string;
  label: string;
  items: string[];
}

export const skillGroups: SkillGroup[] = [
  { id: 'languages', label: 'Programming Languages', items: ['Java', 'Python', 'R', 'C', 'C++', 'C#'] },
  { id: 'web', label: 'Web Development', items: ['HTML', 'CSS', 'JavaScript', 'PHP', 'XML'] },
  {
    id: 'backend',
    label: 'Backend & APIs',
    items: ['Node.js', 'Express.js', 'Flask', 'FastAPI', 'REST APIs', 'WebSocket'],
  },
  { id: 'query', label: 'Query Languages', items: ['SQL', 'NoSQL (MongoDB)', 'PL/SQL'] },
  {
    id: 'ai-ml',
    label: 'AI/ML',
    items: [
      'Machine Learning (preprocessing, training, evaluation)',
      'NLP (text and image processing)',
      'NumPy',
      'Pandas',
      'Scikit-learn',
      'LLM workflows (LangChain, Ollama)',
      'Hugging Face',
    ],
  },
  { id: 'devops-cloud', label: 'DevOps & Cloud', items: ['Cloud Computing', 'AWS', 'GCP', 'CI/CD', 'Linux'] },
  {
    id: 'security',
    label: 'Security',
    items: ['Cyber and Network Security', 'YARA Rules', 'cURL', 'Web Log Analysis', 'Web Attack Forensics'],
  },
  {
    id: 'core',
    label: 'Core Concepts',
    items: ['DSA', 'Operating Systems', 'Computer Architecture', 'Distributed DBMS', 'Big Data and Hadoop'],
  },
  {
    id: 'tools',
    label: 'Other Tools',
    items: ['Git', 'GitHub', 'GitLab', 'Docker', 'Postman', 'Wire Shark', 'Autopsy', 'Android Studio', 'n8n'],
  },
];
