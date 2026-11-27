import { Monitor, Code2, Database, Activity, Network, Shield } from 'lucide-react';
import { profile } from '@/data/profile';

const interestIcons: Record<string, React.ElementType> = {
  'Linux & open-source ecosystems': Monitor,
  'Backend engineering': Code2,
  'Cloud & infrastructure': Database,
  'DevOps & automation': Activity,
  'AI/ML engineering': Activity,
  'Distributed systems': Network,
  'Cybersecurity': Shield,
};

interface IdentityWidgetProps {
  hidden?: boolean;
}

export const IdentityWidget = ({ hidden }: IdentityWidgetProps) => {
  if (hidden) return null;
  return (
    <div className="z-10 relative flex flex-col items-center gap-4 p-8 md:p-12 max-w-2xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 rounded-2xl border border-border bg-surface-raised p-2 shadow-lg">
          <img
            src={profile.avatar}
            alt=""
            className="w-full h-full rounded-xl object-cover border border-border"
            loading="lazy"
          />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-primary-text tracking-tight">
            {profile.name}
          </h1>
          <p className="text-accent font-semibold text-sm md:text-base">
            {profile.headline}
          </p>
        </div>
      </div>
      <p className="text-center text-secondary-text max-w-lg leading-relaxed">
        {profile.introduction}
      </p>
      <div className="flex flex-wrap justify-center gap-3 mt-6">
        {profile.techInterests.map((interest: string, i: number) => {
          const Icon = interestIcons[interest] || Code2;
          return (
            <span
              key={i}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-secondary-text hover:bg-accent hover:text-[#101312] transition-colors"
            >
              <Icon className="w-3 h-3" />
              {interest}
            </span>
          );
        })}
      </div>
      {profile.availability.enabled && (
        <div className="mt-6 flex items-center gap-2 text-xs text-success">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span>Available</span>
        </div>
      )}
    </div>
  );
};
