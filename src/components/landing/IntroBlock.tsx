import { ArrowRight, Github, Linkedin, Mail } from 'lucide-react';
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

/** The intro with the owner's full name in bold wherever it appears. */
const IntroText = ({ text, name }: { text: string; name: string }) => (
  <>
    {text.split(name).map((part, index) => (
      <span key={index}>
        {index > 0 && <strong className="font-bold text-primary-text">{name}</strong>}
        {part}
      </span>
    ))}
  </>
);

export const IntroBlock = ({ entrance }: { entrance: boolean }) => {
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
      <h1 className="sr-only">{landingCopy.name}</h1>
      <p className={cn('mt-5 max-w-[60ch] text-xl leading-relaxed text-secondary-text', rise(300).className)} style={rise(300).style}>
        <IntroText text={landingCopy.intro} name={landingCopy.name} />
      </p>
      <div className={cn('mt-7 flex flex-wrap items-center gap-3', rise(380).className)} style={rise(380).style}>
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
      <ul className={cn('mt-5 flex items-center gap-1', rise(440).className)} style={rise(440).style}>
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
