import { useRef, useState } from 'react';
import { ArrowLeft, ExternalLink, Github, Play, X } from 'lucide-react';
import { Button } from '@/components/shared/Button';
import { cn } from '@/lib/utils';
import { ProjectCover } from './ProjectCover';
import { StackLayers } from './StackLayers';
import type { ProjectView } from './projectModel';

type TabId = 'overview' | 'stack' | 'live' | 'readme';

interface ProjectDetailProps {
  project: ProjectView;
  /** Narrow windows show the detail full width with a back button. */
  narrow: boolean;
  onClose: () => void;
}

export const ProjectDetail = ({ project, narrow, onClose }: ProjectDetailProps) => {
  const tabs: Array<{ id: TabId; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'stack', label: 'Stack by layer' },
    ...(project.demoUrl && !project.demoNewTab ? [{ id: 'live' as const, label: 'Live' }] : []),
    ...(project.readmeHtml ? [{ id: 'readme' as const, label: 'README' }] : []),
  ];
  const [tab, setTab] = useState<TabId>('overview');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = tabs.some((t) => t.id === tab) ? tab : 'overview';

  const onTabKey = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + tabs.length) % tabs.length;
    setTab(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <article aria-labelledby={`project-${project.id}-title`} className="flex min-h-full flex-col">
      <div className="relative h-36 shrink-0 overflow-hidden border-b border-border">
        <ProjectCover id={project.id} coverUrl={project.coverUrl} />
        <span className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" aria-hidden="true" />
        <Button
          variant="secondary"
          size="sm"
          onClick={onClose}
          aria-label={narrow ? 'Back to all projects' : 'Close project'}
          className="absolute left-3 top-3 bg-surface/80 backdrop-blur-sm"
        >
          {narrow ? <ArrowLeft className="h-4 w-4" /> : <X className="h-4 w-4" />}
          {narrow && 'All projects'}
        </Button>
      </div>

      <header className="flex flex-col gap-3 px-5 pb-4 pt-1">
        <div>
          <h2 id={`project-${project.id}-title`} className="section-title text-primary-text">
            {project.name}
          </h2>
          {project.subtitle && <p className="text-sm text-secondary-text">{project.subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {project.category.map((c) => (
            <span key={c} className="rounded-sm border border-border px-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-muted-text">
              {c}
            </span>
          ))}
          {project.inProgress && (
            <span className="rounded-sm border border-warning/60 px-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-warning">In progress</span>
          )}
        </div>
        {(project.repository || project.demoUrl) && (
          <div className="flex flex-wrap gap-2">
            {project.repository && (
              <a href={project.repository.repoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-[13px] font-medium text-primary-text hover:bg-surface-raised">
                <Github className="h-4 w-4" aria-hidden="true" /> View repository
              </a>
            )}
            {project.demoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-[13px] font-medium text-primary-text hover:bg-surface-raised">
                <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open demo
              </a>
            )}
          </div>
        )}
      </header>

      <div role="tablist" aria-label="Project sections" className="flex gap-1 border-b border-border px-5">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(node) => {
              tabRefs.current[i] = node;
            }}
            type="button"
            role="tab"
            id={`tab-${project.id}-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`panel-${project.id}-${t.id}`}
            tabIndex={active === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onTabKey(e, i)}
            className={cn(
              '-mb-px border-b-2 px-3 py-2 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent',
              active === t.id ? 'border-accent text-primary-text' : 'border-transparent text-muted-text hover:text-primary-text',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${project.id}-${active}`} aria-labelledby={`tab-${project.id}-${active}`} className="flex-1 px-5 py-5">
        {active === 'overview' && (
          <ul className="flex flex-col gap-3">
            {project.bullets.map((bullet) => (
              <li key={bullet} className="relative pl-4 text-[15px] leading-relaxed text-secondary-text">
                <span aria-hidden="true" className="absolute left-0 top-[0.65em] h-1.5 w-1.5 rounded-full bg-accent/70" />
                {bullet}
              </li>
            ))}
          </ul>
        )}
        {active === 'stack' && <StackLayers stack={project.stack} />}
        {active === 'live' && project.demoUrl && <LiveDemo url={project.demoUrl} name={project.name} />}
        {active === 'readme' && project.readmeHtml && (
          // Sanitized with rehype-sanitize at build time by the GitHub sync.
          <div className="readme text-sm leading-relaxed text-secondary-text" dangerouslySetInnerHTML={{ __html: project.readmeHtml }} />
        )}
      </div>
    </article>
  );
};

/** Loads the demo only when asked, so opening a project never pulls a third-party page. */
const LiveDemo = ({ url, name }: { url: string; name: string }) => {
  const [loaded, setLoaded] = useState(false);
  if (!loaded) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-lg border border-border bg-surface p-5">
        <p className="text-sm text-secondary-text">The demo runs on an external host and may take a moment to wake up.</p>
        <div className="flex gap-2">
          <Button variant="primary" onClick={() => setLoaded(true)}>
            <Play className="h-4 w-4" aria-hidden="true" /> Load demo
          </Button>
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-md px-4 text-sm text-secondary-text hover:text-primary-text">
            Open in a new tab <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <iframe title={`${name} live demo`} src={url} loading="lazy" className="h-[520px] w-full rounded-lg border border-border bg-surface" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" />
      <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-text hover:text-primary-text">
        Not loading? Open it in a new tab.
      </a>
    </div>
  );
};
