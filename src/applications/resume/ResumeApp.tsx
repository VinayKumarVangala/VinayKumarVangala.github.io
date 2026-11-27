import { useRef, useState } from 'react';
import { ArrowUpRight, Download, ExternalLink, FileText, Minus, Plus, Printer } from 'lucide-react';
import { Tooltip } from '@/components/shared/Tooltip';
import { Magnet } from '@/components/effects/Magnet';
import { currentRole } from '@/data/work';
import { education } from '@/data/education';
import { skillGroups } from '@/data/skills';
import { certifications } from '@/data/certifications';
import { appById } from '@/applications/registry';
import { RESUME_FILENAME, resumeUrl } from '@/lib/assets';
import { formatMonth, parseYearMonth } from '@/lib/dates';
import { openApp } from '@/lib/openApp';
import { useElementWidth } from '@/lib/useElementWidth';

const ZOOM_STEPS = [50, 75, 100, 125, 150, 200];
const PREVIEW_URL = `${import.meta.env.BASE_URL}resume/resume-preview.webp`;
const degree = education.find((e) => e.status === 'in-progress');
const JUMP_LINKS = [
  { appId: 'experience', label: 'Experience timeline' },
  { appId: 'projects', label: 'Projects' },
  { appId: 'stack', label: 'Skills and credentials' },
  { appId: 'contact', label: 'Contact' },
].filter((link) => appById.has(link.appId));

/** Browsers without a built-in PDF viewer would show a blank frame or start a download. */
const canEmbedPdf = () => typeof navigator !== 'undefined' && navigator.pdfViewerEnabled !== false;

const Preview = ({ actions }: { actions?: React.ReactNode }) => (
  <div className="bg-[var(--app-bg)] p-4">
    <a href={resumeUrl} target="_blank" rel="noopener noreferrer" aria-label="Open the resume PDF" className="block">
      <img
        src={PREVIEW_URL}
        alt="First page of the resume"
        width={1191}
        height={1684}
        loading="lazy"
        className="mx-auto w-full max-w-md rounded-md border border-border bg-[var(--page-bg)] shadow-[var(--shadow-window)]"
      />
    </a>
    {actions && <div className="mt-4 flex flex-wrap justify-center gap-2">{actions}</div>}
  </div>
);

const IconButton = ({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) => (
  <Tooltip text={label}>
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-md text-secondary-text transition-colors hover:bg-surface-raised hover:text-primary-text disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
    >
      {children}
    </button>
  </Tooltip>
);

const AtAGlance = () => (
  <aside aria-label="At a glance" className="flex flex-col gap-5 p-5">
    <h2 className="meta-label">At a glance</h2>
    <dl className="flex flex-col gap-3 text-sm">
      <div>
        <dt className="text-muted-text">Current role</dt>
        <dd className="text-primary-text">
          {currentRole.role}, {currentRole.organization}
          <span className="block font-mono text-xs text-muted-text">since {formatMonth(currentRole.start)}</span>
        </dd>
      </div>
      {degree && (
        <div>
          <dt className="text-muted-text">Degree</dt>
          <dd className="text-primary-text">
            B.Tech, {degree.field}
            <span className="block font-mono text-xs text-muted-text">
              {degree.institution}, expected {parseYearMonth(degree.end).year}
            </span>
          </dd>
        </div>
      )}
      <div>
        <dt className="text-muted-text">Credentials</dt>
        <dd className="font-mono text-primary-text">{certifications.length} certifications</dd>
      </div>
    </dl>
    <div className="flex flex-col gap-2">
      <h3 className="meta-label">Skills</h3>
      <dl className="flex flex-col gap-2 text-[13px]">
        {skillGroups.map((group) => (
          <div key={group.id}>
            <dt className="font-medium text-secondary-text">{group.label}</dt>
            <dd className="text-muted-text">{group.items.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </div>
    {JUMP_LINKS.length > 0 && (
      <nav aria-label="Jump to" className="flex flex-col gap-1">
        <h3 className="meta-label mb-1">Go deeper</h3>
        {JUMP_LINKS.map((link) => (
          <button
            key={link.appId}
            type="button"
            onClick={() => openApp(link.appId)}
            className="flex items-center justify-between rounded-md px-2 py-1.5 text-left text-sm text-primary-text hover:bg-surface-raised"
          >
            {link.label}
            <ArrowUpRight className="h-4 w-4 text-muted-text" aria-hidden="true" />
          </button>
        ))}
      </nav>
    )}
  </aside>
);

export const ResumeApp = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const width = useElementWidth(rootRef);
  const wide = width >= 760;
  const embedded = wide && canEmbedPdf();
  const [zoomIndex, setZoomIndex] = useState(2);
  const zoom = ZOOM_STEPS[zoomIndex];

  const print = () => {
    try {
      frameRef.current?.contentWindow?.focus();
      frameRef.current?.contentWindow?.print();
    } catch {
      window.open(resumeUrl, '_blank', 'noopener');
    }
  };

  const download = (
    <Magnet>
      <a
        href={resumeUrl}
        download={RESUME_FILENAME}
        className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Download className="h-4 w-4" aria-hidden="true" /> Download
      </a>
    </Magnet>
  );

  const openInTab = (
    <a
      href={resumeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm text-primary-text hover:bg-surface-raised"
    >
      <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open in new tab
    </a>
  );

  return (
    <div ref={rootRef} className="flex h-full flex-col">
      <div
        role="toolbar"
        aria-label="Resume"
        className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-2"
      >
        <span className="flex min-w-0 items-center gap-2">
          <FileText className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span className="truncate font-mono text-xs text-secondary-text">{RESUME_FILENAME}</span>
        </span>
        <span className="flex items-center gap-2">
          {wide && (
            <>
              {embedded && (
                <span className="flex items-center rounded-md border border-border">
                  <IconButton label="Zoom out" onClick={() => setZoomIndex((i) => i - 1)} disabled={zoomIndex === 0}>
                    <Minus className="h-4 w-4" />
                  </IconButton>
                  <span className="w-12 text-center font-mono text-xs tabular-nums text-secondary-text" aria-live="polite">
                    {zoom}%
                  </span>
                  <IconButton
                    label="Zoom in"
                    onClick={() => setZoomIndex((i) => i + 1)}
                    disabled={zoomIndex === ZOOM_STEPS.length - 1}
                  >
                    <Plus className="h-4 w-4" />
                  </IconButton>
                </span>
              )}
              {embedded && (
                <IconButton label="Print" onClick={print}>
                  <Printer className="h-4 w-4" />
                </IconButton>
              )}
              {openInTab}
              {download}
            </>
          )}
        </span>
      </div>

      {wide ? (
        <div className="grid min-h-0 flex-1 grid-cols-[1fr_300px]">
          {embedded ? (
            <div className="min-h-0 bg-[var(--app-bg)] p-4">
              <iframe
                key={zoom}
                ref={frameRef}
                title="Resume of Vinay Kumar Vangala"
                src={`${resumeUrl}#zoom=${zoom}&navpanes=0&toolbar=0`}
                className="h-full w-full rounded-md border border-border bg-[var(--page-bg)] shadow-[var(--shadow-window)]"
              />
            </div>
          ) : (
            <div className="min-h-0 overflow-y-auto">
              <Preview />
            </div>
          )}
          <div className="min-h-0 overflow-y-auto border-l border-border bg-surface">
            <AtAGlance />
          </div>
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Preview
            actions={
              <>
                {download}
                {openInTab}
              </>
            }
          />
          <AtAGlance />
        </div>
      )}
    </div>
  );
};
