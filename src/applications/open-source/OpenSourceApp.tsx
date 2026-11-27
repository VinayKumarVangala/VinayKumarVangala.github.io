import { useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import { profile } from '@/data/profile';
import { CountUp } from '@/components/effects/CountUp';
import { useElementWidth } from '@/lib/useElementWidth';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { cn } from '@/lib/utils';
import { ContributionHeatmap } from './ContributionHeatmap';
import { CommitRhythm, CommunityCard, ExternalContributions, LanguageBar } from './Sections';
import { githubProfile, syncedOn } from './githubData';

const Stat = ({ value, label }: { value: number; label: string }) => {
  const reducedMotion = useReducedMotion();
  return (
    <span className="flex flex-col">
      <CountUp to={value} instant={reducedMotion} className="font-mono text-xl font-medium tabular-nums text-primary-text" />
      <span className="meta-label">{label}</span>
    </span>
  );
};

const HeaderBand = () => {
  const name = githubProfile.name ?? profile.name;
  const stats = [
    { value: githubProfile.public_repos, label: 'repositories' },
    { value: githubProfile.followers, label: 'followers' },
  ].filter((s) => s.value > 0);

  return (
    <header className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-surface p-4">
      {githubProfile.avatar ? (
        <img
          src={`${import.meta.env.BASE_URL}${githubProfile.avatar}`}
          alt=""
          width={56}
          height={56}
          className="h-14 w-14 rounded-full border border-border"
        />
      ) : (
        <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-surface-raised font-mono text-lg text-secondary-text">
          VK
        </span>
      )}
      <div className="min-w-[200px] flex-1">
        <h2 className="text-lg font-semibold text-primary-text">{name}</h2>
        <a
          href={githubProfile.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-mono text-[13px] text-secondary-text hover:text-accent"
        >
          @{githubProfile.login}
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
        {githubProfile.bio && <p className="mt-1 text-sm text-secondary-text">{githubProfile.bio}</p>}
      </div>
      {stats.length > 0 && (
        <div className="flex items-center gap-6">
          {stats.map((s) => (
            <Stat key={s.label} {...s} />
          ))}
        </div>
      )}
      {syncedOn && <p className="w-full font-mono text-[11px] text-muted-text">as of {syncedOn}</p>}
    </header>
  );
};

export const OpenSourceApp = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const wide = useElementWidth(rootRef) >= 820;
  return (
    <div ref={rootRef} className="flex flex-col gap-4 p-4 md:p-5">
      <HeaderBand />
      <ContributionHeatmap />
      <div className={cn('grid items-start gap-4', wide ? 'grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]' : 'grid-cols-1')}>
        <div className="flex flex-col gap-4 empty:hidden">
          <ExternalContributions />
          <CommitRhythm />
        </div>
        <div className="flex flex-col gap-4">
          <CommunityCard />
          <LanguageBar />
        </div>
      </div>
    </div>
  );
};
