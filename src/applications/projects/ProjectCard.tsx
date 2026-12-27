import { Star } from 'lucide-react';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { TechIcon } from '@/components/shared/TechIcon';
import { cn } from '@/lib/utils';
import { ProjectCover } from './ProjectCover';
import type { ProjectView } from './projectModel';

interface CardProps {
  project: ProjectView;
  selected: boolean;
  onOpen: () => void;
  className?: string;
  featured?: boolean;
}

const RepoFacts = ({ project }: { project: ProjectView }) =>
  project.demoUrl || (project.repository && (project.repository.stars > 0 || project.repository.language)) ? (
    <span className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-muted-text">
      {project.demoUrl && <span className="text-accent">Live demo</span>}
      {project.repository?.language && <span>{project.repository.language}</span>}
      {project.repository && project.repository.stars > 0 && (
        <span className="flex items-center gap-1">
          <Star className="h-3 w-3" aria-hidden="true" />
          {project.repository.stars}
        </span>
      )}
    </span>
  ) : null;

const StackStrip = ({ stack, limit }: { stack: string[]; limit: number }) => (
  <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-secondary-text">
    {stack.slice(0, limit).map((tech) => (
      <TechIcon key={tech} name={tech} size={15} />
    ))}
    {stack.length > limit && <span className="font-mono text-[11px] text-muted-text">+{stack.length - limit}</span>}
  </span>
);

export const ProjectCard = ({ project, selected, onOpen, className, featured }: CardProps) => (
  <SpotlightCard
    className={cn(
      'group overflow-hidden rounded-lg border bg-surface transition-colors',
      selected ? 'border-accent' : 'border-border hover:border-muted-text',
      className,
    )}
  >
    <button
      type="button"
      onClick={onOpen}
      aria-pressed={selected}
      className="relative z-[2] flex h-full w-full flex-col text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
    >
      <span className={cn('block w-full shrink-0 overflow-hidden border-b border-border', featured ? 'h-64' : 'h-28')}>
        <ProjectCover id={project.id} coverUrl={project.coverUrl} className="transition-transform duration-300 group-hover:scale-[1.02]" />
      </span>
      <span className="flex flex-col gap-2 p-4">
        <span className="flex items-start justify-between gap-3">
          <span className="card-title text-primary-text">{project.name}</span>
          {project.inProgress && (
            <span className="shrink-0 rounded-sm border border-warning/60 px-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-warning">
              In progress
            </span>
          )}
        </span>
        <span className={cn('text-sm leading-relaxed text-secondary-text', !featured && 'line-clamp-2')}>{project.summary}</span>
        <span className="mt-1 flex items-center justify-between gap-3">
          <StackStrip stack={project.stack} limit={featured ? 10 : 6} />
          <RepoFacts project={project} />
        </span>
      </span>
    </button>
  </SpotlightCard>
);

export const ProjectRow = ({ project, selected, onOpen }: CardProps) => (
  <button
    type="button"
    onClick={onOpen}
    aria-pressed={selected}
    className={cn(
      'grid w-full grid-cols-[72px_1fr] items-center gap-3 rounded-md border p-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent',
      selected ? 'border-accent bg-surface' : 'border-transparent hover:bg-surface',
    )}
  >
    <span className="h-12 overflow-hidden rounded border border-border">
      <ProjectCover id={project.id} coverUrl={project.coverUrl} />
    </span>
    <span className="min-w-0">
      <span className="block truncate text-sm font-semibold text-primary-text">{project.name}</span>
      <span className="block truncate text-[13px] text-muted-text">{project.summary}</span>
    </span>
  </button>
);
