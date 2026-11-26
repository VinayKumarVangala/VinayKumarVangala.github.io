import { Card, Badge } from '@/components/shared';

export const AboutApp = () => {
  return (
    <div className="h-full overflow-y-auto p-6 gap-6">
      <Card raised padded>
        <h2 className="font-semibold text-primary-text mb-2">Introduction</h2>
        <p className="text-secondary-text leading-relaxed">
          I am Vinay Kumar Vangala, a student engineer with a strong interest in applying
          technical skills to real-world challenges. I enjoy learning by doing and am excited
          to contribute meaningfully, continue growing, and gain hands-on experience by working
          on practical solutions and innovative projects.
        </p>
      </Card>

      <Card raised padded>
        <h2 className="font-semibold text-primary-text mb-2">Engineering philosophy</h2>
        <p className="text-secondary-text leading-relaxed">
          I believe in building systems that are simple to understand, reliable to operate, and
          easy to maintain. Infrastructure should be treated as code, deployments should be
          automated and observable, and security should be baked in from the start rather than
          bolted on at the end.
        </p>
      </Card>

      <Card raised padded>
        <h2 className="font-semibold text-primary-text mb-2">Technical interests</h2>
        <div className="flex flex-wrap gap-2">
          {[
            'Linux & open-source ecosystems',
            'Backend engineering',
            'Cloud & infrastructure',
            'DevOps & automation',
            'AI/ML engineering',
            'Distributed systems',
            'Cybersecurity',
          ].map((t, i) => (
            <Badge key={i} variant="default">{t}</Badge>
          ))}
        </div>
      </Card>

      <Card raised padded>
        <h2 className="font-semibold text-primary-text mb-2">Current learning</h2>
        <ul className="list-disc list-inside text-secondary-text leading-relaxed space-y-1">
          <li>Scalable backend system design and distributed patterns</li>
          <li>Cloud-native infrastructure and CI/CD reliability</li>
          <li>AI/ML engineering with LLMs and MLOps workflows</li>
          <li>Cybersecurity fundamentals and network forensics</li>
        </ul>
      </Card>

      <Card raised padded>
        <h2 className="font-semibold text-primary-text mb-2">Community participation</h2>
        <ul className="list-disc list-inside text-secondary-text leading-relaxed space-y-1">
          <li>Vice President, Cloud Community Club (C³)</li>
          <li>Technical Team Member, Student Developers Community (SDC)</li>
          <li>Public Relations Head, Student Alumni Relations Cell (SARC)</li>
        </ul>
      </Card>
    </div>
  );
};
