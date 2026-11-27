import { useState } from 'react';
import { orgInfo, orgLogoUrl, type OrgSlug } from '@/data/org-logos';
import { cn } from '@/lib/utils';

export interface OrgLogoProps {
  slug: OrgSlug;
  /** Overrides the registered organisation name for the accessible label. */
  name?: string;
  size?: number;
  className?: string;
}

/** Organisation logo, or a bordered monogram tile when no file exists in public/media/orgs/. */
export const OrgLogo = ({ slug, name, size = 40, className }: OrgLogoProps) => {
  const org = orgInfo(slug);
  const url = orgLogoUrl(slug);
  const [failed, setFailed] = useState(false);
  const label = name ?? org.name;
  const tile = 'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-surface-raised';

  if (url && !failed) {
    return (
      // Padding in pixels: a percentage would resolve against the parent's width, not the tile's.
      <span className={cn(tile, className)} style={{ width: size, height: size, padding: Math.round(size * 0.08), background: 'var(--logo-tile)' }}>
        <img
          src={url}
          alt={label}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={cn(tile, 'font-mono font-medium text-secondary-text', className)}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.3)) }}
    >
      {org.monogram}
    </span>
  );
};
