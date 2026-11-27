import { useMemo } from 'react';
import { cn } from '@/lib/utils';

const WIDTH = 400;
const HEIGHT = 200;

const hashString = (value: string) => {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** Small seeded PRNG (mulberry32) so a project's cover never changes between visits. */
const seededRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type Shape = { kind: 'rect' | 'circle' | 'ring' | 'line'; x: number; y: number; w: number; h: number; opacity: number };

const patterns: Array<(random: () => number) => Shape[]> = [
  // Dot matrix with a few lit cells.
  (random) => {
    const shapes: Shape[] = [];
    for (let x = 20; x < WIDTH; x += 24)
      for (let y = 20; y < HEIGHT; y += 24) {
        const lit = random() > 0.86;
        shapes.push({ kind: 'circle', x, y, w: lit ? 5 : 2, h: 0, opacity: lit ? 0.7 : 0.25 });
      }
    return shapes;
  },
  // Bar chart rising to the right.
  (random) =>
    Array.from({ length: 16 }, (_, i) => {
      const h = 30 + (i / 16) * 90 + random() * 50;
      return { kind: 'rect' as const, x: 24 + i * 23, y: HEIGHT - h, w: 14, h, opacity: 0.1 + random() * 0.3 };
    }),
  // Concentric arcs from one corner.
  (random) => {
    const cx = random() > 0.5 ? WIDTH : 0;
    return Array.from({ length: 9 }, (_, i) => ({ kind: 'ring' as const, x: cx, y: HEIGHT, w: 40 + i * 34, h: 0, opacity: 0.12 + (i % 3) * 0.12 }));
  },
  // Blocks on a grid, like a service map.
  (random) => {
    const shapes: Shape[] = [];
    for (let x = 16; x < WIDTH - 40; x += 64)
      for (let y = 16; y < HEIGHT - 30; y += 48) {
        if (random() < 0.45) shapes.push({ kind: 'rect', x, y, w: 48, h: 32, opacity: 0.08 + random() * 0.3 });
        if (random() < 0.3) shapes.push({ kind: 'line', x: x + 48, y: y + 16, w: 16, h: 0, opacity: 0.4 });
      }
    return shapes;
  },
];

export interface ProjectCoverProps {
  id: string;
  coverUrl?: string;
  className?: string;
}

/** A real screenshot when one exists, otherwise a deterministic pattern seeded by the project id. */
export const ProjectCover = ({ id, coverUrl, className }: ProjectCoverProps) => {
  const shapes = useMemo(() => {
    const seed = hashString(id);
    return patterns[seed % patterns.length](seededRandom(seed));
  }, [id]);

  if (coverUrl) {
    return <img src={coverUrl} alt="" loading="lazy" decoding="async" className={cn('h-full w-full object-cover', className)} />;
  }

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      className={cn('h-full w-full bg-surface-raised text-accent', className)}
    >
      {shapes.map((shape, i) => {
        if (shape.kind === 'rect') return <rect key={i} x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={3} fill="currentColor" opacity={shape.opacity} />;
        if (shape.kind === 'line')
          return <line key={i} x1={shape.x} y1={shape.y} x2={shape.x + shape.w} y2={shape.y} stroke="currentColor" strokeWidth={1.5} opacity={shape.opacity} />;
        if (shape.kind === 'ring')
          return <circle key={i} cx={shape.x} cy={shape.y} r={shape.w} fill="none" stroke="currentColor" strokeWidth={1.5} opacity={shape.opacity} />;
        return <circle key={i} cx={shape.x} cy={shape.y} r={shape.w} fill="currentColor" opacity={shape.opacity} />;
      })}
    </svg>
  );
};
