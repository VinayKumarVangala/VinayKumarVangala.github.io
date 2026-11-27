import { NotebookPen } from 'lucide-react';
import stats from '@/generated/dsa-stats.json';
import { practiceProfiles } from '@/data/dsa';

interface PlatformStats {
  platform: string;
  handle: string;
  url: string;
  solved: number;
}

const platforms = ((stats as { platforms?: PlatformStats[] }).platforms ?? []).filter((p) => p.solved > 0);
const hasProfile = Object.values(practiceProfiles).some(Boolean);

/** Solved counts from linked practice profiles; an honest empty state until one is linked. */
export const PracticeLog = () => {
  if (!hasProfile || !platforms.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-lg border border-border bg-surface text-accent">
          <NotebookPen className="h-6 w-6" aria-hidden="true" />
        </span>
        <h3 className="card-title text-primary-text">Nothing logged yet</h3>
        <p className="max-w-sm text-sm text-secondary-text">Practice stats will show here once a problem-solving profile is linked.</p>
      </div>
    );
  }
  return (
    <ul className="mx-auto grid max-w-3xl gap-4 p-5 sm:grid-cols-2">
      {platforms.map((p) => (
        <li key={p.platform} className="rounded-lg border border-border bg-surface p-4">
          <p className="meta-label">{p.platform}</p>
          <p className="font-mono text-3xl tabular-nums text-primary-text">{p.solved}</p>
          <p className="text-sm text-secondary-text">problems solved</p>
          <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-mono text-xs hover:underline">
            @{p.handle}
          </a>
        </li>
      ))}
    </ul>
  );
};
