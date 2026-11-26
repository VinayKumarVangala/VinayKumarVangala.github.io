import { Card } from '@/components/shared/Card';
import { Github, Users } from 'lucide-react';

export const OpenSourceApp = () => {
  return (
    <div className="h-full overflow-y-auto p-6 gap-6 max-w-4xl mx-auto">
      <Card raised padded>
        <h2 className="font-semibold text-primary-text mb-2">Open Source</h2>
        <p className="text-secondary-text">
          Demonstrating actual contributions and community participation. Data is drawn from
          public GitHub information and the owner's resume.
        </p>
      </Card>

      <Card raised padded>
        <h3 className="font-semibold text-primary-text mb-3">GitHub Profile</h3>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-surface-raised border border-border flex items-center justify-center text-accent">
            <Github className="w-6 h-6" />
          </div>
          <div>
            <div className="font-medium text-primary-text">VinayKumarVangala</div>
            <div className="text-sm text-muted-text">github.com/VinayKumarVangala</div>
          </div>
        </div>
      </Card>

      <Card raised padded>
        <h3 className="font-semibold text-primary-text mb-3">Public repositories</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {[
            { name: 'Facial Attendance System', desc: 'Face recognition attendance with AWS' },
            { name: 'Remote Desktop Controller', desc: 'Real-time remote desktop & file transfer' },
            { name: 'Corpus Collection Engine', desc: 'Multilingual corpus collection (Streamlit)' },
            { name: 'Jeevan Setu', desc: 'AI emergency response coordination' },
            { name: 'setLedger', desc: 'AI business management suite' },
            { name: 'Scout.io', desc: 'Pluggable AI chatbot with AES-256' },
            { name: 'Gatekeeper', desc: 'AI agent DDoS defense simulation' },
          ].map((r, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border bg-surface">
              <div>
                <div className="font-medium text-primary-text">{r.name}</div>
                <div className="text-xs text-muted-text">{r.desc}</div>
              </div>
              <div className="text-accent text-xs">Repository</div>
            </div>
          ))}
        </div>
      </Card>

      <Card raised padded>
        <h3 className="font-semibold text-primary-text mb-3">Community involvement</h3>
        <div className="grid gap-3 md:grid-cols-3">
          <div className="p-4 rounded-lg border border-border bg-surface text-center">
            <Users className="w-6 h-6 mx-auto mb-2 text-accent" />
            <div className="font-medium text-primary-text">Cloud Community Club (C³)</div>
            <div className="text-xs text-secondary-text">Vice President</div>
          </div>
          <div className="p-4 rounded-lg border border-border bg-surface text-center">
            <Users className="w-6 h-6 mx-auto mb-2 text-accent" />
            <div className="font-medium text-primary-text">Student Developers Community (SDC)</div>
            <div className="text-xs text-secondary-text">Technical Team Member</div>
          </div>
          <div className="p-4 rounded-lg border border-border bg-surface text-center">
            <Users className="w-6 h-6 mx-auto mb-2 text-accent" />
            <div className="font-medium text-primary-text">Student Alumni Relations Cell (SARC)</div>
            <div className="text-xs text-secondary-text">Public Relations Head</div>
          </div>
        </div>
      </Card>

      <div className="text-[11px] text-muted-text text-center">
        Contribution counts and PR statistics are not fabricated — only data available from
        public sources is displayed.
      </div>
    </div>
  );
};
