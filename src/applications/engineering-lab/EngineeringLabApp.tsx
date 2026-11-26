import { useState } from 'react';
import { Card, Badge } from '@/components/shared';

const nodes = [
  { id: 'backend', label: 'Backend Engineering', children: ['api-design', 'databases', 'auth'] },
  { id: 'api-design', label: 'API Design', children: ['rest', 'graphql', 'websockets'] },
  { id: 'rest', label: 'REST', children: ['fastapi', 'express'] },
  { id: 'fastapi', label: 'FastAPI', children: [] },
  { id: 'express', label: 'Express.js', children: [] },
  { id: 'databases', label: 'Databases', children: ['postgres', 'mongodb', 'sqlite'] },
  { id: 'postgres', label: 'PostgreSQL', children: [] },
  { id: 'mongodb', label: 'MongoDB', children: [] },
  { id: 'sqlite', label: 'SQLite', children: [] },
  { id: 'auth', label: 'Authentication', children: ['jwt', 'oauth'] },
  { id: 'jwt', label: 'JWT', children: [] },
  { id: 'oauth', label: 'OAuth', children: [] },
  { id: 'cloud', label: 'Cloud', children: ['aws', 'gcp', 'infrastructure'] },
  { id: 'aws', label: 'AWS', children: ['iam', 'ec2', 's3'] },
  { id: 'gcp', label: 'GCP', children: [] },
  { id: 'infrastructure', label: 'Infrastructure', children: ['docker', 'ci-cd'] },
  { id: 'devops', label: 'DevOps', children: ['ci-cd', 'monitoring', 'github-actions'] },
  { id: 'ci-cd', label: 'CI/CD', children: ['github-actions', 'deployment'] },
  { id: 'ai-ml', label: 'AI/ML', children: ['fine-tuning', 'evaluation', 'mlops'] },
  { id: 'fine-tuning', label: 'Model Fine-tuning', children: [] },
  { id: 'evaluation', label: 'Evaluation', children: [] },
  { id: 'mlops', label: 'MLOps', children: [] },
  { id: 'cybersecurity', label: 'Cybersecurity', children: ['network', 'forensics'] },
  { id: 'network', label: 'Networking', children: [] },
  { id: 'forensics', label: 'Web Attack Forensics', children: [] },
];

export const EngineeringLabApp = () => {
  const [selected, setSelected] = useState<string | null>(null);

  const node = nodes.find((n) => n.id === selected);
  const related = node ? nodes.filter((n) => node.children.includes(n.id)) : [];

  return (
    <div className="h-full overflow-y-auto p-6 gap-6">
      <Card raised padded>
        <h2 className="font-semibold text-primary-text mb-2">Engineering Lab</h2>
        <p className="text-secondary-text">
          Interactive knowledge and engineering map. Select a category to explore related
          concepts, technologies, and projects.
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-3">
          <Card raised padded className="h-full">
            <h3 className="font-semibold text-primary-text mb-3">Categories</h3>
            <div className="space-y-2">
              {nodes
                .filter((n) => n.children.length > 0)
                .map((n) => (
                  <button
                    key={n.id}
                    onClick={() => setSelected(n.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg border transition-colors ${
                      selected === n.id
                        ? 'bg-accent text-[#101312] border-accent'
                        : 'border-border text-secondary-text hover:bg-surface-raised hover:border-border'
                    }`}
                  >
                    {n.label}
                  </button>
                ))}
            </div>
          </Card>
        </div>

        <div className="md:col-span-9">
          <Card raised padded className="h-full">
            <h3 className="font-semibold text-primary-text mb-3">
              {selected ? node?.label : 'Select a category'}
            </h3>
            {selected && node && related.length > 0 ? (
              <div className="space-y-3">
                <p className="text-secondary-text">Related concepts &amp; technologies:</p>
                <div className="flex flex-wrap gap-2">
                  {related.map((r) => (
                    <Badge key={r.id} variant="default">{r.label}</Badge>
                  ))}
                </div>
              </div>
            ) : selected ? (
              <p className="text-muted-text">No related concepts documented yet.</p>
            ) : (
              <p className="text-muted-text text-center py-8">
                Select a category from the list to see related concepts and technologies.
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
