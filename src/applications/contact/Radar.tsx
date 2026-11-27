import { contact } from '@/data/contact';
import { useNow } from '@/lib/useNow';
import { useReducedMotion } from '@/lib/useReducedMotion';

const SIZE = 220;
const CENTER = SIZE / 2;
const RINGS = [24, 48, 72, 96];

const formatCoordinate = (value: number, positive: string, negative: string) =>
  `${Math.abs(value).toFixed(4)}° ${value >= 0 ? positive : negative}`;

/** Location card: concentric rings that ping a few times from Hyderabad, plus live local time. */
export const Radar = () => {
  const now = useNow(1000);
  const reducedMotion = useReducedMotion();
  const time = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const { lat, lon } = contact.coordinates;

  return (
    <section aria-label="Location" className="flex flex-col items-center gap-4 rounded-lg border border-border bg-surface p-5">
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" className="text-accent">
        {RINGS.map((r) => (
          <circle key={r} cx={CENTER} cy={CENTER} r={r} fill="none" stroke="var(--color-border)" strokeWidth={1} />
        ))}
        <line x1={CENTER} y1={8} x2={CENTER} y2={SIZE - 8} stroke="var(--color-border)" strokeDasharray="2 4" />
        <line x1={8} y1={CENTER} x2={SIZE - 8} y2={CENTER} stroke="var(--color-border)" strokeDasharray="2 4" />
        {!reducedMotion &&
          [0, 1, 2].map((i) => (
            <circle key={i} cx={CENTER} cy={CENTER} r={6} fill="none" stroke="currentColor" strokeWidth={1.5} className="radar-ping" style={{ animationDelay: `${i * 0.9}s` }} />
          ))}
        <circle cx={CENTER} cy={CENTER} r={5} fill="currentColor" />
        <circle cx={CENTER} cy={CENTER} r={10} fill="currentColor" opacity={0.18} />
      </svg>
      <div className="text-center">
        <p className="text-base font-semibold text-primary-text">{contact.location}</p>
        <p className="font-mono text-xs text-muted-text">
          {formatCoordinate(lat, 'N', 'S')}, {formatCoordinate(lon, 'E', 'W')}
        </p>
        <p className="mt-2 font-mono text-2xl tabular-nums text-primary-text">
          {time} <span className="text-xs text-muted-text">IST</span>
        </p>
      </div>
    </section>
  );
};
