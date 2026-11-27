import { techIcon } from '@/lib/techIcons';
import { cn } from '@/lib/utils';

export interface TechIconProps {
  name: string;
  size?: number;
  /** The name is already visible next to the icon, so the icon is hidden from assistive tech. */
  decorative?: boolean;
  className?: string;
}

/** Monochrome technology logo (simple-icons), or the name in mono text when no logo exists. */
export const TechIcon = ({ name, size = 16, decorative, className }: TechIconProps) => {
  const icon = techIcon(name);
  if (!icon) {
    return (
      <span title={name} className={cn('whitespace-nowrap font-mono text-[11px] text-secondary-text', className)}>
        {name}
      </span>
    );
  }
  return (
    <svg
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name })}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={cn('shrink-0 fill-current', className)}
    >
      {!decorative && <title>{name}</title>}
      <path d={icon.path} />
    </svg>
  );
};
