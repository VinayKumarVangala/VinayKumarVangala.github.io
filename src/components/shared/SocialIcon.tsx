import { Github, Linkedin, Mail } from 'lucide-react';
import { siMedium, siX } from 'simple-icons';
import type { SocialLink } from '@/content/schema';
import { cn } from '@/lib/utils';

const LUCIDE: Partial<Record<SocialLink['icon'], React.ElementType>> = { github: Github, linkedin: Linkedin, mail: Mail };
const BRAND_PATHS: Partial<Record<SocialLink['icon'], string>> = { medium: siMedium.path, x: siX.path };

/** Decorative icon for a social link; the link itself carries the accessible name. */
export const SocialIcon = ({ icon, className }: { icon: SocialLink['icon']; className?: string }) => {
  const path = BRAND_PATHS[icon];
  if (path) {
    // simple-icons glyphs fill their box, so they are drawn slightly smaller to match Lucide's stroke icons.
    return (
      <svg aria-hidden="true" viewBox="-2 -2 28 28" className={cn('fill-current', className)}>
        <path d={path} />
      </svg>
    );
  }
  const Icon = LUCIDE[icon] ?? Mail;
  return <Icon className={className} aria-hidden="true" />;
};
