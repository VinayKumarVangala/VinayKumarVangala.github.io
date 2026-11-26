import { Card, Badge } from '@/components/shared';
import { Button } from '@/components/shared/Button';
import { Github, Linkedin, Mail, FileText, RefreshCw } from 'lucide-react';
import { profile } from '@/data/profile';

interface HomeAppProps {
  onOpenProjects: () => void;
  onOpenExperience: () => void;
}

export const HomeApp = ({ onOpenProjects, onOpenExperience }: HomeAppProps) => {
  const downloadResume = () => {
    const url = '/media/VANGALA VINAY KUMAR.pdf';
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Vangala_Vinay_Kumar_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-full flex flex-col overflow-y-auto p-6 gap-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex items-center gap-3">
          <Github className="w-5 h-5 text-accent" />
          <span className="text-sm font-semibold text-primary-text">{profile.name}</span>
        </div>
        <p className="text-accent font-semibold text-sm">{profile.headline}</p>
        <p className="text-center text-secondary-text max-w-md leading-relaxed">
          {profile.introduction}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card raised padded>
          <h3 className="font-semibold text-primary-text mb-3">Selected interests</h3>
          <div className="flex flex-wrap gap-2">
            {profile.techInterests.map((t, i) => (
              <Badge key={i} variant="default">{t}</Badge>
            ))}
          </div>
        </Card>

        <Card raised padded>
          <h3 className="font-semibold text-primary-text mb-3">Availability</h3>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span className="text-success text-xs font-medium">Online (mock)</span>
          </div>
        </Card>
      </div>

      <Card raised padded>
        <h3 className="font-semibold text-primary-text mb-4">Featured projects</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {[
            { name: 'Facial Attendance System', cat: 'AI/ML · Cloud' },
            { name: 'Remote Desktop Controller', cat: 'Developer Tools · Networking' },
            { name: 'Corpus Collection Engine', cat: 'AI/ML · Open Source' },
            { name: 'Jeevan Setu', cat: 'Backend · Web' },
            { name: 'setLedger', cat: 'AI/ML · Web' },
            { name: 'Scout.io', cat: 'AI/ML · Cybersecurity' },
            { name: 'Gatekeeper', cat: 'AI/ML · Cybersecurity · DevOps' },
          ].map((p, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border bg-surface hover:bg-surface-raised cursor-pointer transition-colors group">
              <div>
                <div className="font-medium text-primary-text">{p.name}</div>
                <div className="text-[11px] text-muted-text">{p.cat}</div>
              </div>
              <div className="text-accent/80">▸</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
        <Button variant="primary" size="lg" onClick={onOpenProjects} className="w-full sm:w-auto">
          <FileText className="w-4 h-4 mr-2" /> Explore Projects
        </Button>
        <Button size="lg" onClick={onOpenExperience} className="w-full sm:w-auto">
          <RefreshCw className="w-4 h-4 mr-2" /> View Experience
        </Button>
        <Button variant="ghost" size="lg" onClick={downloadResume} className="w-full sm:w-auto">
          <FileText className="w-4 h-4 mr-2" /> Download Resume
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
        <a
          href="https://github.com/VinayKumarVangala"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-surface text-primary-text hover:bg-surface-raised transition-colors"
        >
          <Github className="w-4 h-4" /> GitHub
        </a>
        <a
          href="https://linkedin.com/in/vinay-kumar-vangala"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-surface text-primary-text hover:bg-surface-raised transition-colors"
        >
          <Linkedin className="w-4 h-4" /> LinkedIn
        </a>
        <a
          href="mailto:vinaykumarvangala05@gmail.com"
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-surface text-primary-text hover:bg-surface-raised transition-colors"
        >
          <Mail className="w-4 h-4" /> Contact
        </a>
      </div>
    </div>
  );
};
