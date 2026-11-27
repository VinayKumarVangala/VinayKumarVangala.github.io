import { ArrowRight, Github, Linkedin, Mail } from 'lucide-react';
import { BlurText } from '@/components/effects/BlurText';
import { RotatingText } from '@/components/effects/RotatingText';
import { Button } from '@/components/shared/Button';
import { Tooltip } from '@/components/shared/Tooltip';
import { socialLinks } from '@/data/social-links';
import { landingCopy } from '@/data/landing';
import { openApp } from '@/lib/openApp';
import { cn } from '@/lib/utils';

const SOCIAL_ICONS: Record<string, React.ElementType> = { github: Github, linkedin: Linkedin, mail: Mail };

export const greetingFor = (hour: number) => {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export interface IntroBlockProps {
  entrance: boolean;
  /** Stops the role line while a window covers the landing. */
  paused: boolean;
  reducedMotion: boolean;
}

export const IntroBlock = ({ entrance, paused, reducedMotion }: IntroBlockProps) => {
  const rise = (delayMs: number) =>
    entrance ? { className: 'rise-in', style: { animationDelay: `${delayMs}ms` } } : { className: '', style: undefined };

  return (
    <div className="flex max-w-[640px] flex-col items-start">
      <p className={cn('font-mono text-xs uppercase tracking-[0.12em] text-accent', rise(150).className)} style={rise(150).style}>
        Welcome to VK's Workspace
      </p>
      <p className={cn('mt-2 font-mono text-[13px] text-secondary-text', rise(200).className)} style={rise(200).style}>
        {greetingFor(new Date().getHours())}
      </p>
      <h1 className="mt-3 text-[length:var(--text-display)] font-bold leading-[var(--leading-display)] tracking-tight text-primary-text">
        <BlurText text={landingCopy.name} animate={entrance} delay={250} />
      </h1>
      <p className={cn('mt-3 text-2xl font-medium text-secondary-text', rise(450).className)} style={rise(450).style}>
        <RotatingText items={landingCopy.roles} paused={paused} reducedMotion={reducedMotion} className="text-primary-text" />
      </p>
      <p className={cn('mt-5 max-w-[60ch] text-base leading-relaxed text-secondary-text', rise(520).className)} style={rise(520).style}>
        {landingCopy.intro}
      </p>
      <div className={cn('mt-7 flex flex-wrap items-center gap-3', rise(600).className)} style={rise(600).style}>
        <Button variant="primary" size="lg" onClick={() => openApp('projects')}>
          Explore my work
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button variant="secondary" size="lg" onClick={() => openApp('experience')} className="bg-background/50 backdrop-blur-sm">
          See my experience
        </Button>
        <Button variant="ghost" size="lg" onClick={() => openApp('resume')}>
          Resume
        </Button>
      </div>
      <p className={cn('mt-3 hidden font-mono text-xs text-muted-text md:block', rise(650).className)} style={rise(650).style}>
        Press <kbd className="rounded border border-border bg-surface-raised/70 px-1.5 py-0.5 text-secondary-text">Super</kbd> to search apps
      </p>
      <ul className={cn('mt-6 flex items-center gap-1', rise(700).className)} style={rise(700).style}>
        {socialLinks.map((link) => {
          const Icon = SOCIAL_ICONS[link.icon] ?? Mail;
          const external = !link.url.startsWith('mailto:');
          return (
            <li key={link.label}>
              <Tooltip text={link.label}>
                <a
                  href={link.url}
                  aria-label={link.label}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="flex h-10 w-10 items-center justify-center rounded-md text-secondary-text transition-colors hover:bg-surface-raised/70 hover:text-primary-text"
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </a>
              </Tooltip>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
