import { useMemo } from 'react';
import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationLinkDatum, type SimulationNodeDatum } from 'd3-force';
import { techIcon } from '@/lib/techIcons';
import { cn } from '@/lib/utils';
import { buildStackGraph, type GraphNode } from './stackGraph';

type LaidOutNode = GraphNode & SimulationNodeDatum;

const PROJECT_RADIUS = 30;
const TECH_RADIUS = 13;
const TICKS = 320;

/** Static force layout: computed once, so the map never drifts or animates on its own. */
const useLayout = () =>
  useMemo(() => {
    const { nodes, links } = buildStackGraph();
    const simNodes: LaidOutNode[] = nodes.map((n) => ({ ...n }));
    const simLinks: Array<SimulationLinkDatum<LaidOutNode>> = links.map((l) => ({ ...l }));
    forceSimulation(simNodes)
      .force('link', forceLink<LaidOutNode, SimulationLinkDatum<LaidOutNode>>(simLinks).id((d) => d.id).distance(46).strength(0.9))
      .force('charge', forceManyBody().strength(-70))
      .force('center', forceCenter(0, 0))
      // Stronger vertical pull than horizontal: a wide layout that suits a wide window.
      .force('x', forceX(0).strength(0.02))
      .force('y', forceY(0).strength(0.2))
      .force('collide', forceCollide<LaidOutNode>((d) => (d.kind === 'project' ? PROJECT_RADIUS + 34 : TECH_RADIUS + 9)))
      .stop()
      .tick(TICKS);
    const xs = simNodes.map((n) => n.x ?? 0);
    const ys = simNodes.map((n) => n.y ?? 0);
    const pad = 56;
    const box = { x: Math.min(...xs) - pad, y: Math.min(...ys) - pad, w: Math.max(...xs) - Math.min(...xs) + pad * 2, h: Math.max(...ys) - Math.min(...ys) + pad * 2 };
    const byId = new Map(simNodes.map((n) => [n.id, n]));
    return { nodes: simNodes, links, byId, box };
  }, []);

export interface SkillMapProps {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export const SkillMap = ({ selectedId, onSelect }: SkillMapProps) => {
  const { nodes, links, byId, box } = useLayout();
  const selected = selectedId ? byId.get(selectedId) : undefined;
  const related = new Set<string>(selected ? [selected.id, ...(selected.kind === 'tech' ? selected.projectIds : selected.techIds)] : []);
  const dim = (id: string) => Boolean(selected) && !related.has(id);

  return (
    <div className="flex h-full flex-col gap-2">
      <svg
        viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
        className="min-h-[360px] w-full flex-1 rounded-lg border border-border bg-[var(--graph-canvas)]"
        role="group"
        aria-label="Technologies linked to the projects that use them"
        onClick={(e) => {
          if (e.target === e.currentTarget) onSelect(null);
        }}
      >
        {links.map((link) => {
          const a = byId.get(link.source)!;
          const b = byId.get(link.target)!;
          const active = selected && related.has(link.source) && related.has(link.target);
          return (
            <line
              key={`${link.source}-${link.target}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={active ? 'var(--color-accent)' : 'var(--color-border)'}
              strokeWidth={active ? 2 : 1}
              opacity={selected && !active ? 0.25 : 1}
            />
          );
        })}
        {nodes.map((node) => {
          const isProject = node.kind === 'project';
          const icon = isProject ? undefined : techIcon(node.label);
          const isSelected = node.id === selectedId;
          return (
            <g
              key={node.id}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={isProject ? `${node.label}, ${node.techIds.length} technologies` : `${node.label}, used in ${node.projectIds.length} project${node.projectIds.length === 1 ? '' : 's'}`}
              transform={`translate(${node.x} ${node.y})`}
              opacity={dim(node.id) ? 0.25 : 1}
              className="cursor-pointer outline-none [&:focus-visible>circle]:stroke-[var(--color-accent)] [&:focus-visible>rect]:stroke-[var(--color-accent)]"
              onClick={() => onSelect(isSelected ? null : node.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(isSelected ? null : node.id);
                }
              }}
            >
              {isProject ? (
                <>
                  <rect
                    x={-PROJECT_RADIUS * 2}
                    y={-14}
                    width={PROJECT_RADIUS * 4}
                    height={28}
                    rx={6}
                    fill={isSelected ? 'var(--color-accent)' : 'var(--color-surface-raised)'}
                    stroke={related.has(node.id) ? 'var(--color-accent)' : 'var(--color-border)'}
                    strokeWidth={1.5}
                  />
                  <text textAnchor="middle" y={4} className={cn('font-sans text-[11px] font-semibold')} fill={isSelected ? 'var(--color-accent-contrast)' : 'var(--color-primary-text)'}>
                    {node.label.length > 20 ? `${node.label.slice(0, 19)}…` : node.label}
                  </text>
                </>
              ) : (
                <>
                  <circle r={TECH_RADIUS} fill={isSelected ? 'var(--color-accent)' : 'var(--color-surface)'} stroke={related.has(node.id) ? 'var(--color-accent)' : 'var(--color-border)'} strokeWidth={1.5} />
                  {icon ? (
                    <svg x={-7} y={-7} width={14} height={14} viewBox="0 0 24 24">
                      <path d={icon.path} fill={isSelected ? 'var(--color-accent-contrast)' : 'var(--color-secondary-text)'} />
                    </svg>
                  ) : (
                    <circle r={3} fill="var(--color-muted-text)" />
                  )}
                  <text textAnchor="middle" y={TECH_RADIUS + 12} className="font-mono text-[9px]" fill="var(--color-secondary-text)">
                    {node.label.length > 18 ? `${node.label.slice(0, 17)}…` : node.label}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
      <p className="font-mono text-[11px] text-muted-text" aria-live="polite">
        {selected
          ? selected.kind === 'tech'
            ? `${selected.label}: used in ${selected.projectIds.map((id) => byId.get(id)!.label).join(', ')}`
            : `${selected.label}: ${selected.techIds.map((id) => byId.get(id)!.label).join(', ')}`
          : 'Select a technology or a project to see what it connects to.'}
      </p>
    </div>
  );
};
