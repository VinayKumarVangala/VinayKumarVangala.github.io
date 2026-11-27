import { groupByLayer } from '@/data/stack-layers';
import { TechIcon } from '@/components/shared/TechIcon';
import { techIcon } from '@/lib/techIcons';

const TechChip = ({ name }: { name: string }) => (
  <li className="flex items-center gap-2 rounded border border-border bg-surface-raised px-2 py-1 text-[13px] text-primary-text">
    {techIcon(name) && <TechIcon name={name} size={14} decorative className="text-secondary-text" />}
    {name}
  </li>
);

/** The project's listed technologies placed into layers, top (client) to bottom (infrastructure). */
export const StackLayers = ({ stack }: { stack: string[] }) => {
  const { layers, unclassified } = groupByLayer(stack);
  return (
    <div className="flex flex-col gap-2">
      <ol aria-label="Stack by layer" className="flex flex-col gap-2">
        {layers.map(({ layer, items }, i) => (
          <li key={layer} className="relative grid grid-cols-[132px_1fr] items-stretch gap-3">
            {i < layers.length - 1 && <span aria-hidden="true" className="absolute left-[65px] top-full h-2 w-px bg-accent/50" />}
            <span className="flex items-center justify-center rounded-md border border-accent/40 bg-accent/10 px-2 text-center font-mono text-[11px] uppercase tracking-[0.06em] text-accent">
              {layer}
            </span>
            <ul className="flex flex-wrap gap-2 rounded-md border border-border bg-surface p-2">
              {items.map((tech) => (
                <TechChip key={tech} name={tech} />
              ))}
            </ul>
          </li>
        ))}
      </ol>
      {unclassified.length > 0 && <p className="font-mono text-xs text-muted-text">Also: {unclassified.join(', ')}</p>}
    </div>
  );
};
