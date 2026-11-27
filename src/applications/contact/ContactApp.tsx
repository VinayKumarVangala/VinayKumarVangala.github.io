import { useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Send, UserPlus } from 'lucide-react';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { DecryptedText } from '@/components/effects/DecryptedText';
import { Magnet } from '@/components/effects/Magnet';
import { Button } from '@/components/shared/Button';
import { Tooltip } from '@/components/shared/Tooltip';
import { LeaveNoteForm } from '@/components/shared/LeaveNoteForm';
import { SocialIcon } from '@/components/shared/SocialIcon';
import type { SocialLink } from '@/content/schema';
import { buildVCard, contact } from '@/data/contact';
import { useElementWidth } from '@/lib/useElementWidth';
import { cn } from '@/lib/utils';

interface Channel {
  id: string;
  label: string;
  value: string;
  href: string;
  icon: SocialLink['icon'];
  external: boolean;
}

/** The address shown on a tile: no scheme or "www.", and LinkedIn shortened to in/<name> so it fits. */
const displayUrl = (url: string) =>
  url
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/^linkedin\.com\//, '')
    .replace(/\/$/, '');

const CHANNELS: Channel[] = [
  { id: 'email', label: 'Email', value: contact.email, href: `mailto:${contact.email}`, icon: 'mail', external: false },
  ...contact.profiles.map((l) => ({ id: l.icon, label: l.label, value: displayUrl(l.url), href: l.url, icon: l.icon, external: true })),
];

const copyText = async (value: string) => {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
};

const ChannelTile = ({ channel, compact }: { channel: Channel; compact: boolean }) => {
  const [hovered, setHovered] = useState(false);
  const [copied, setCopied] = useState(false);
  const isEmail = channel.id === 'email';

  const onCopy = async () => {
    if (await copyText(isEmail ? channel.value : channel.href)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const open = (
    <a
      href={channel.href}
      {...(channel.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium transition-colors',
        isEmail ? 'bg-accent text-accent-contrast hover:bg-accent-hover' : 'border border-border text-primary-text hover:bg-surface-raised',
      )}
    >
      {isEmail ? <Send className="h-4 w-4" aria-hidden="true" /> : <ExternalLink className="h-4 w-4" aria-hidden="true" />}
      Open
      <span className="sr-only">{channel.label}</span>
    </a>
  );

  return (
    <li>
      <SpotlightCard
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        className={cn('flex min-h-[72px] items-center gap-x-4 gap-y-2 rounded-lg border border-border bg-surface px-4 py-3', compact && 'flex-wrap')}
      >
        <span className="relative z-[2] flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-surface-raised text-accent">
          <SocialIcon icon={channel.icon} className="h-5 w-5" />
        </span>
        <span className="relative z-[2] min-w-0 flex-1">
          <span className="meta-label block">{channel.label}</span>
          <span
            className={cn('block whitespace-nowrap font-mono text-primary-text', compact ? 'overflow-x-auto text-[13px]' : 'truncate text-sm')}
            title={channel.value}
          >
            {isEmail ? <DecryptedText text={channel.value} active={hovered} /> : channel.value}
          </span>
        </span>
        <span className={cn('relative z-[2] flex shrink-0 items-center gap-1.5', compact && 'w-full justify-end')}>
          <Tooltip text={copied ? 'Copied' : `Copy ${channel.label === 'Email' ? 'address' : 'link'}`} side="top">
            <button
              type="button"
              onClick={onCopy}
              aria-label={`Copy ${channel.label}`}
              className="flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] text-secondary-text transition-colors hover:bg-surface-raised hover:text-primary-text"
            >
              {copied ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              <span aria-live="polite" className={cn(!copied && 'sr-only')}>
                {copied ? 'Copied' : ''}
              </span>
            </button>
          </Tooltip>
          {isEmail ? <Magnet>{open}</Magnet> : open}
        </span>
      </SpotlightCard>
    </li>
  );
};

const NoteSection = () => (
  <section aria-labelledby="note-title" className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5">
    <div>
      <h2 id="note-title" className="text-base font-semibold text-primary-text">
        Leave a note
      </h2>
      <p className="mt-1 text-sm text-secondary-text">It comes straight to me. Add your email or LinkedIn in the message if you'd like a reply.</p>
    </div>
    <LeaveNoteForm />
  </section>
);

const downloadVCard = () => {
  const url = URL.createObjectURL(new Blob([buildVCard()], { type: 'text/vcard;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'Vinay-Kumar-Vangala.vcf';
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const ContactApp = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const wide = useElementWidth(rootRef) >= 820;

  return (
    <div ref={rootRef} className={cn('grid min-h-full gap-6 p-6', wide ? 'grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-start p-8' : 'grid-cols-1')}>
      <div className="flex flex-col gap-6">
        <header>
          <h2 className={cn('font-bold leading-[1.05] tracking-tight text-primary-text', wide ? 'text-[64px]' : 'text-[40px]')}>
            Say hello<span className="text-accent">.</span>
          </h2>
          <p className="mt-3 text-base text-secondary-text">{contact.supportLine}</p>
        </header>
        <ul aria-label="Ways to reach me" className="flex flex-col gap-3">
          {CHANNELS.map((channel) => (
            <ChannelTile key={channel.id} channel={channel} compact={!wide} />
          ))}
        </ul>
        <div>
          <Button variant="ghost" size="sm" onClick={downloadVCard}>
            <UserPlus className="h-4 w-4" aria-hidden="true" /> Download contact card (.vcf)
          </Button>
        </div>
      </div>
      <NoteSection />
    </div>
  );
};
