import { useState } from 'react';
import { Search, Github, RefreshCw } from 'lucide-react';
import { Card, Badge } from '@/components/shared';
import { Button } from '@/components/shared/Button';
import { featuredProjects, allProjectIds } from '@/data/featured-projects';

const projects = allProjectIds.map((id) => {
  const featured = featuredProjects.find((f) => f.id === id)!;
  return {
    id,
    name: featured.customTitle,
    shortDescription: featured.customDescription,
    category: featured.category as unknown as string[],
    repoUrl: `https://github.com/VinayKumarVangala/${id}`,
    featured: true,
    source: 'curated' as const,
    verification: 'Verified' as const,
  };
});

export const ProjectLaboratoryApp = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const allCategories = Array.from(new Set(projects.flatMap((p) => p.category)));

  const filtered = projects.filter((p) => {
    if (featuredOnly && !p.featured) return false;
    if (category !== 'all' && !p.category.includes(category)) return false;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.shortDescription.toLowerCase().includes(q) ||
      (p.category as string[]).some((c) => c.toLowerCase().includes(q))
    );
  });

  return (
    <div className="h-full flex flex-col overflow-hidden p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <div>
          <h2 className="text-lg font-bold text-primary-text">Project Laboratory</h2>
          <p className="text-xs text-muted-text">
            {projects.length} repositories (curated from resume)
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
                <Badge variant="muted">{p.source}</Badge>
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
              <div className="flex items-center gap-2 text-xs text-accent">
                <Github className="w-3 h-3" /> View repository
              </div>
            </Card>
          ))
        )}
      </div>

      {selected && (
        <ProjectDetail
          project={projects.find((p) => p.id === selected)!}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
};

type Project = (typeof projects)[number];

const ProjectDetail = ({ project, onClose }: { project: Project; onClose: () => void }) => {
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
          <div>
            <h4 className="font-semibold text-primary-text mb-1">Source</h4>
            <p className="text-xs text-muted-text">
              Project information sourced from the owner's resume and curated project metadata.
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
          </div>
        </div>
        <p className="mt-4 text-[11px] text-muted-text text-center">
          Project information sourced from the public repository README and selected repository files.
        </p>
      </Card>
    </div>
  );
};
