import { useRef, useState } from 'react';
import { Activity, Brain, Cloud, GraduationCap, MapPin, Network, Server, ShieldCheck, Terminal } from 'lucide-react';
import photo from '@/generated/profile-photo.json';
import { bio, focusAreas, location, objective } from '@/data/about';
import { education } from '@/data/education';
import { profile } from '@/data/profile';
import { currentRole } from '@/data/work';
import { OrgLogo } from '@/components/shared/OrgLogo';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { Tooltip } from '@/components/shared/Tooltip';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { formatMonth } from '@/lib/dates';
import { useElementWidth } from '@/lib/useElementWidth';
import { cn } from '@/lib/utils';

const FOCUS_ICONS: Record<string, React.ElementType> = {
  'Linux & open-source ecosystems': Terminal,
  'Backend engineering': Server,
  'Cloud & infrastructure': Cloud,
  'DevOps & automation': Activity,
  'AI/ML engineering': Brain,
  'Distributed systems': Network,
  Cybersecurity: ShieldCheck,
};

const photoFile = (photo as { file: string | null }).file;
const photoUrl = photoFile ? `${import.meta.env.BASE_URL}media/${photoFile}` : null;
const degree = education.find((e) => e.status === 'in-progress');
const milestones = [...education].sort((a, b) => a.end.localeCompare(b.end));

/** The identity card. In the wide layout it fills the fixed left column, socials pinned to the bottom. */
const ProfileCard = ({ fill }: { fill: boolean }) => (
  <SpotlightCard className={cn('flex flex-col items-center rounded-lg border border-border bg-surface px-5 py-6 text-center', fill && 'h-full min-h-[420px]')}>
    <div className={cn('relative z-[2] flex flex-col items-center gap-4', fill && 'my-auto')}>
      <span className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-2 border-accent/50 bg-surface-raised shadow-sm">
        {photoUrl ? (
          <img src={photoUrl} alt={profile.name} width={144} height={144} className="h-full w-full object-cover" />
        ) : (
          <span aria-hidden="true" className="font-mono text-3xl font-medium text-secondary-text">
            VK
          </span>
        )}
      </span>
      <div>
        <h2 className="text-xl font-semibold text-primary-text">{profile.name}</h2>
        <p className="mt-1 text-sm text-primary-text">{currentRole.role}</p>
        <p className="text-sm text-secondary-text">{currentRole.organization}</p>
      </div>
      <dl className="flex w-full flex-col gap-2 border-t border-border pt-4 text-left text-sm">
        <div className="flex items-start gap-2.5">
          <dt className="sr-only">Location</dt>
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-text" aria-hidden="true" />
          <dd className="text-secondary-text">{location}</dd>
        </div>
        {degree && (
          <div className="flex items-start gap-2.5">
            <dt className="sr-only">Studying</dt>
            <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-muted-text" aria-hidden="true" />
            <dd className="text-secondary-text">
              B.Tech, AI and Machine Learning
              <span className="block font-mono text-xs text-muted-text">SNIST, expected {formatMonth(degree.end)}</span>
            </dd>
          </div>
        )}
      </dl>
    </div>
    <ul className={cn('relative z-[2] flex w-full justify-center gap-1 border-t border-border pt-4', fill ? 'mt-6' : 'mt-4')}>
      {profile.socialLinks.map((link) => (
        <li key={link.label}>
          <Tooltip text={link.label} side="top">
            <a
              href={link.url}
              aria-label={link.label}
              {...(link.url.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
              className="flex h-9 w-9 items-center justify-center rounded-md text-secondary-text transition-colors hover:bg-surface-raised hover:text-primary-text"
            >
              <SocialIcon icon={link.icon} className="h-4 w-4" />
            </a>
          </Tooltip>
        </li>
      ))}
    </ul>
  </SpotlightCard>
);

/** Keyboard-operable stepper: arrows move between milestones, the panel shows the selected one. */
const EducationStepper = () => {
  const [selected, setSelected] = useState(milestones.length - 1);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = milestones[selected];

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + milestones.length) % milestones.length;
    setSelected(next);
    refs.current[next]?.focus();
  };

  return (
    <section aria-labelledby="education-title" className="flex flex-col gap-4">
      <h3 id="education-title" className="meta-label">
        Education
      </h3>
      <ol role="tablist" aria-label="Education milestones" className="relative grid grid-cols-3">
        <span aria-hidden="true" className="absolute left-[16.6%] right-[16.6%] top-5 h-0.5 bg-border" />
        <span
          aria-hidden="true"
          className="absolute left-[16.6%] top-5 h-0.5 bg-accent transition-[width] duration-300"
          style={{ width: `${(selected / (milestones.length - 1)) * 66.8}%` }}
        />
        {milestones.map((m, i) => (
          <li key={m.id} className="relative flex flex-col items-center gap-2 text-center">
            <button
              ref={(node) => {
                refs.current[i] = node;
              }}
              type="button"
              role="tab"
              id={`edu-tab-${m.id}`}
              aria-selected={selected === i}
              aria-label={`${m.qualification === 'Bachelor of Technology' ? 'B.Tech' : m.qualification}, ${m.status === 'in-progress' ? 'in progress' : formatMonth(m.end)}`}
              aria-controls="edu-panel"
              tabIndex={selected === i ? 0 : -1}
              onClick={() => setSelected(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                'relative z-[1] rounded-full p-0.5 outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-accent',
                selected === i ? 'ring-2 ring-accent' : 'ring-1 ring-border',
              )}
            >
              <OrgLogo slug={m.orgSlug} size={36} className="rounded-full" />
            </button>
            <span className="text-[13px] font-medium text-primary-text">{m.qualification === 'Bachelor of Technology' ? 'B.Tech' : m.qualification}</span>
            <span className="font-mono text-[11px] text-muted-text">{m.status === 'in-progress' ? 'In progress' : formatMonth(m.end)}</span>
          </li>
        ))}
      </ol>
      <div id="edu-panel" role="tabpanel" aria-labelledby={`edu-tab-${current.id}`} className="rounded-lg border border-border bg-surface p-4">
        <p className="text-base font-semibold text-primary-text">{current.field ? `${current.qualification}, ${current.field}` : current.qualification}</p>
        <p className="text-sm text-secondary-text">
          {current.institution}, {current.location}
        </p>
        <p className="mt-1 font-mono text-xs text-muted-text">
          {current.status === 'in-progress' ? `In progress, expected ${formatMonth(current.end)}` : `Completed ${formatMonth(current.end)}`}
        </p>
      </div>
    </section>
  );
};

export const AboutApp = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const wide = useElementWidth(rootRef) >= 760;

  // Wide: the card stays put in the left column while the right column scrolls on its own.
  return (
    <div ref={rootRef} className={cn(wide ? 'grid h-full grid-cols-[320px_minmax(0,1fr)]' : 'p-5')}>
      <div className={cn(wide && 'min-h-0 overflow-y-auto border-r border-border p-5')}>
        <ProfileCard fill={wide} />
      </div>
      <div className={cn('flex flex-col gap-8', wide ? 'min-w-0 overflow-y-auto p-6' : 'mt-6')}>
        <figure className="border-l-2 border-accent pl-5">
          <blockquote className="text-lg leading-relaxed text-primary-text">{objective}</blockquote>
          <figcaption className="meta-label mt-3">Objective</figcaption>
        </figure>
        {bio && <p className="text-base leading-relaxed text-secondary-text">{bio}</p>}
        <EducationStepper />
        <section aria-labelledby="focus-title" className="flex flex-col gap-3">
          <h3 id="focus-title" className="meta-label">
            Focus areas
          </h3>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-2">
            {focusAreas.map((area) => {
              const Icon = FOCUS_ICONS[area] ?? Server;
              return (
                <li key={area} className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="text-sm text-primary-text">{area}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
};
