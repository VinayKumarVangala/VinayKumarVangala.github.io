import { useState, useEffect } from 'react';
import { Search, Github, RefreshCw } from 'lucide-react';
import { Card, Badge } from '@/components/shared';
import { Button } from '@/components/shared/Button';
import { featuredProjects, allProjectIds } from '@/data/featured-projects';

interface ProjectCard {
  id: string;
  name: string;
  shortDescription: string;
  category: string[];
  status: 'active' | 'archived' | 'prototype';
  repoUrl: string;
  stars: number;
  language: string | null;
  topics: string[];
  updatedAt: string;
  featured: boolean;
  source: 'discovered' | 'curated';
  readmeUrl?: string;
}

interface GeneratedState {
  repos: ProjectCard[];
  details: Record<string, any>;
  total: number;
  loaded: boolean;
}

function mapRepo(r: any): ProjectCard {
  return {
    id: r.id,
    name: r.name,
    shortDescription: r.shortDescription,
    category: Array.isArray(r.category) ? [...r.category] : [],
    status: r.status,
    repoUrl: r.repoUrl,
    stars: r.stars ?? 0,
    language: r.language ?? null,
    topics: Array.isArray(r.topics) ? [...r.topics] : [],
    updatedAt: r.updatedAt ?? '',
    featured: r.featured ?? false,
    source: 'discovered' as const,
  };
}

async function loadGenerated(): Promise<GeneratedState> {
  let repos: ProjectCard[] = [];
  let details: Record<string, any> = {};
  let total = 0;

  try {
    const reposMod = await import('@/generated/repositories.json');
    const reposData = reposMod.default ?? reposMod;
    total = reposData.total_count ?? 0;
    repos = (reposData.repositories ?? []).map(mapRepo);
  } catch {
    // generated data not available yet
  }

  try {
    const detailsMod = await import('@/generated/project-details.json');
    details = (detailsMod.default ?? detailsMod).projects ?? {};
  } catch {
    // generated data not available yet
  }

  return { repos, details, total, loaded: true };
}

function buildProjectCatalog(
  curated: ProjectCard[],
  discovered: ProjectCard[]
): ProjectCard[] {
  // Discovered projects not already in curated (match by name)
  const curatedNames = new Set(curated.map((c) => c.name));
  const discoveredNotCurated = discovered.filter((d) => !curatedNames.has(d.name));
  return [...curated, ...discoveredNotCurated];
}

export const ProjectLaboratoryApp = () => {
  const [gen, setGen] = useState<GeneratedState>({
    repos: [],
    details: {},
    total: 0,
    loaded: false,
  });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    loadGenerated().then(setGen);
  }, []);

  // Curated featured projects (preserve overrides)
  const curated: ProjectCard[] = allProjectIds.map((id) => {
    const featured = featuredProjects.find((f) => f.id === id)!;
    const detail = gen.details[featured.customTitle ?? id];
    return {
      id,
      name: featured.customTitle,
      shortDescription: featured.customDescription,
      category: Array.isArray(featured.category) ? [...featured.category] : [],
      status: 'active' as const,
      repoUrl: `https://github.com/VinayKumarVangala/${id}`,
      stars: detail?.github?.stars ?? 0,
      language: null,
      topics: detail?.github?.topics ? [...detail.github.topics] : [],
      updatedAt: detail?.github?.updatedAt ?? '',
      featured: true,
      source: 'curated' as const,
      readmeUrl: detail?.readmeUrl,
    };
  });

  const catalog = buildProjectCatalog(curated, gen.repos);
  const allCategories = Array.from(new Set(catalog.flatMap((p) => p.category)));

  const filtered = catalog.filter((p) => {
    if (featuredOnly && !p.featured) return false;
    if (category !== 'all' && !p.category.includes(category)) return false;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.shortDescription.toLowerCase().includes(q) ||
      p.category.some((c: string) => c.toLowerCase().includes(q))
    );
  });

  return (
    <div className="h-full flex flex-col overflow-hidden p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <div>
          <h2 className="text-lg font-bold text-primary-text">Project Laboratory</h2>
          <p className="text-xs text-muted-text">
            {gen.loaded && gen.total > 0
              ? `${gen.total} repositories discovered via GitHub API`
              : 'Curated projects (run sync:github to fetch from GitHub)'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setFeaturedOnly(!featuredOnly)}>
            {featuredOnly ? 'All Projects' : 'Featured Only'}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSearch('')}>
            <RefreshCw className="w-3 h-3 mr-1" /> Reset
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-text" />
          <input
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-surface text-primary-text focus:outline-none focus:ring-accent"
            placeholder="Search projects..."
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1 overflow-x-auto">
          <Button
            variant={category === 'all' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setCategory('all')}
          >
            All
          </Button>
          {allCategories.map((c) => (
            <Button
              key={c}
              variant={category === c ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setCategory(c)}
            >
              {c}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <p className="text-muted-text">No projects match your filters.</p>
          </div>
        ) : (
          filtered.map((p) => (
            <Card
              key={p.id}
              raised
              padded
              className="cursor-pointer group hover:border-accent transition-colors"
              onClick={() => setSelected(p.id)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="font-medium text-primary-text group-hover:text-accent transition-colors">
                  {p.name}
                </div>
                <Badge variant={p.source === 'discovered' ? 'success' : 'muted'}>
                  {p.source}
                </Badge>
              </div>
              <p className="text-sm text-secondary-text line-clamp-2 mb-3">
                {p.shortDescription}
              </p>
              <div className="flex flex-wrap gap-1 mb-3">
                {p.category.map((c, i) => (
                  <Badge key={i} variant="default" className="text-[10px]">
                    {c}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center justify-between text-xs text-muted-text">
                <div className="flex items-center gap-1">
                  {p.language && <span className="w-2 h-2 rounded-full bg-accent" />}
                  {p.language}
                </div>
                <span>{p.stars} ★</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-accent mt-2">
                <Github className="w-3 h-3" /> View repository
              </div>
            </Card>
          ))
        )}
      </div>

      {selected && (
        <ProjectDetail
          project={catalog.find((p) => p.id === selected)!}
          onClose={() => setSelected(null)}
          details={gen.details}
        />
      )}
    </div>
  );
};

type Project = ProjectCard;

const ProjectDetail = ({
  project,
  onClose,
  details,
}: {
  project: Project;
  onClose: () => void;
  details: Record<string, any>;
}) => {
  const detail = details[project.name] || details[project.id];

  return (
    <div className="fixed inset-0 z-[50] flex items-center justify-center p-4 bg-[#101312]/90 backdrop-blur-sm" onClick={onClose}>
      <Card raised padded className="w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-primary-text">{project.name}</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-primary-text mb-1">Overview</h4>
            <p className="text-secondary-text">{project.shortDescription}</p>
          </div>
          <div>
            <h4 className="font-semibold text-primary-text mb-1">Category</h4>
            <div className="flex flex-wrap gap-1">
              {project.category.map((c: string, i: number) => (
                <Badge key={i} variant="default">{c}</Badge>
              ))}
            </div>
          </div>
          {detail && (
            <div>
              <h4 className="font-semibold text-primary-text mb-1">Repository Details</h4>
              <div className="grid gap-2 md:grid-cols-2 text-sm text-secondary-text">
                <div>Stars: {detail.github?.stars ?? 0}</div>
                <div>Language: {detail.github?.language ?? '—'}</div>
                <div>Topics: {detail.github?.topics?.join(', ') ?? '—'}</div>
                <div>Updated: {new Date(detail.github?.updatedAt ?? '').toLocaleDateString()}</div>
              </div>
            </div>
          )}
          <div>
            <h4 className="font-semibold text-primary-text mb-1">Source</h4>
            <p className="text-xs text-muted-text">
              Project information sourced from the owner's resume and curated project metadata.
              {Object.keys(details).length > 0 && ' Augmented with GitHub repository data.'}
            </p>
          </div>
          <div className="flex gap-2">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-accent bg-accent text-[#101312] hover:bg-accent-hover transition-colors"
            >
              <Github className="w-4 h-4" /> GitHub Repository
            </a>
            {detail?.readmeUrl && (
              <a
                href={detail.readmeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-surface text-primary-text hover:bg-surface-raised transition-colors"
              >
                <span className="w-4 h-4">📄</span> View README
              </a>
            )}
          </div>
        </div>
        <p className="mt-4 text-[11px] text-muted-text text-center">
          Project information sourced from the public repository README and selected repository files.
        </p>
      </Card>
    </div>
  );
};
