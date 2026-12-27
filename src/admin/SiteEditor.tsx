import { useEffect, useMemo, useState } from 'react';
import { Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { validateSite, type DsaProfiles, type SiteCopy, type SocialLink } from '@/content/schema';
import { Button } from '@/components/shared/Button';
import { Select } from '@/components/controls';
import type { GitHubClient } from './github';
import { ProfileCrawler } from './ProfileCrawler';
import { describeError, useRepoJson } from './useRepoFile';
import { ErrorList, LinesField, Loading, Panel, SaveNotice, TextArea, TextField, type SaveStatus } from './ui';

const ICONS: SocialLink['icon'][] = ['github', 'linkedin', 'x', 'medium', 'mail'];

const tidySite = (site: SiteCopy): SiteCopy => ({
  ...site,
  focusAreas: site.focusAreas.map((s) => s.trim()).filter(Boolean),
  contributionRepos: (site.contributionRepos ?? []).map((s) => s.trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '')).filter(Boolean),
  hiddenRepos: (site.hiddenRepos ?? []).map((s) => s.trim()).filter(Boolean),
  socialLinks: site.socialLinks.map((l) => ({ ...l, label: l.label.trim(), url: l.url.trim() })),
});

/** One-file editor: keeps a working copy, validates it, and commits it. */
const useDraft = <T,>(client: GitHubClient, path: string, tidy: (value: T) => T) => {
  const file = useRepoJson<T>(client, path);
  const loaded = file.state.status === 'ready' ? file.state.data : null;
  const [draft, setDraft] = useState<T | null>(null);
  const [status, setStatus] = useState<SaveStatus>({ kind: 'idle' });
  useEffect(() => {
    if (loaded) setDraft(loaded);
  }, [loaded]);
  const dirty = useMemo(() => draft !== null && loaded !== null && JSON.stringify(tidy(draft)) !== JSON.stringify(loaded), [draft, loaded, tidy]);
  const save = async (message: string) => {
    if (!draft) return;
    setStatus({ kind: 'saving' });
    try {
      const tidied = tidy(draft);
      const commitUrl = await file.save(tidied, message);
      setDraft(tidied);
      setStatus({ kind: 'saved', commitUrl });
    } catch (error) {
      setStatus({ kind: 'error', message: describeError(error) });
    }
  };
  return { file, loaded, draft, setDraft, status, dirty, save };
};

const SaveActions = ({ dirty, disabled, onDiscard, onSave }: { dirty: boolean; disabled: boolean; onDiscard: () => void; onSave: () => void }) => (
  <>
    {dirty && <span className="font-mono text-[11px] text-warning">Unsaved changes</span>}
    <Button size="sm" variant="ghost" onClick={onDiscard} disabled={!dirty}>
      <RotateCcw className="h-4 w-4" aria-hidden="true" /> Discard
    </Button>
    <Button size="sm" variant="primary" onClick={onSave} disabled={!dirty || disabled}>
      <Save className="h-4 w-4" aria-hidden="true" /> Save to GitHub
    </Button>
  </>
);

export const SiteEditor = ({ client }: { client: GitHubClient }) => {
  const { file, loaded, draft: site, setDraft, status, dirty, save } = useDraft<SiteCopy>(client, 'src/content/site.json', tidySite);
  if (file.state.status === 'error') return <ErrorList errors={[file.state.message]} />;
  if (!site) return <Loading />;

  const errors = validateSite(tidySite(site));
  const set = <K extends keyof SiteCopy>(key: K, value: SiteCopy[K]) => setDraft({ ...site, [key]: value });
  const setLink = (index: number, patch: Partial<SocialLink>) => set('socialLinks', site.socialLinks.map((l, i) => (i === index ? { ...l, ...patch } : l)));

  return (
    <Panel
      title="Profile and site copy"
      actions={<SaveActions dirty={dirty} disabled={errors.length > 0 || status.kind === 'saving'} onDiscard={() => setDraft(loaded)} onSave={() => save('content(site): update profile copy from admin')} />}
    >
      <div className="flex flex-col gap-5">
        <SaveNotice status={status} actionsUrl={client.actionsUrl} />
        <div className="grid gap-4 md:grid-cols-3">
          <TextField label="Name" value={site.name} onChange={(v) => set('name', v)} required />
          <TextField label="Email" type="email" value={site.email} onChange={(v) => set('email', v)} required />
          <TextField label="Location" value={site.location} onChange={(v) => set('location', v)} required />
        </div>
        <TextArea label="Landing intro" value={site.landing.intro} onChange={(v) => set('landing', { intro: v })} required rows={3} help="Your full name is shown in bold wherever it appears" />
        <TextArea label="Objective" value={site.objective} onChange={(v) => set('objective', v)} required help="Shown in About and the terminal" />
        <TextArea label="Bio" value={site.bio} onChange={(v) => set('bio', v)} rows={5} />
        <LinesField label="Focus areas" value={site.focusAreas} onChange={(v) => set('focusAreas', v)} help="One per line; shown as About's interest list" />
        <LinesField
          label="Contribution repositories"
          value={site.contributionRepos ?? []}
          onChange={(v) => set('contributionRepos', v)}
          help="owner/name, one per line. For repositories where your commits sit on branches or the repo is private; the next sync picks them up"
        />
        <LinesField
          label="Hidden repositories"
          value={site.hiddenRepos ?? []}
          onChange={(v) => set('hiddenRepos', v)}
          help="Repository names, one per line, left out of the Projects repository list. This does not make them private on GitHub"
        />
        <TextField label="Contact support line" value={site.contact.supportLine} onChange={(v) => set('contact', { supportLine: v })} />

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-[13px] font-medium text-primary-text">Social links</legend>
          {site.socialLinks.map((link, index) => (
            <div key={index} className="grid items-end gap-3 md:grid-cols-[1fr_2fr_160px_auto]">
              <TextField label="Label" value={link.label} onChange={(v) => setLink(index, { label: v })} />
              <TextField label="URL" type="url" value={link.url} onChange={(v) => setLink(index, { url: v })} mono />
              <Select label="Icon" value={link.icon} onChange={(v) => setLink(index, { icon: v })} options={ICONS.map((i) => ({ value: i, label: i }))} />
              <Button size="md" variant="ghost" aria-label={`Remove ${link.label}`} onClick={() => set('socialLinks', site.socialLinks.filter((_, i) => i !== index))}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ))}
          <Button size="sm" className="self-start" onClick={() => set('socialLinks', [...site.socialLinks, { label: '', url: 'https://', icon: 'github' }])}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add link
          </Button>
        </fieldset>
        <ErrorList errors={errors} />
      </div>
    </Panel>
  );
};

const HANDLE = /^[A-Za-z0-9_.-]{1,40}$/;
const tidyDsa = (dsa: DsaProfiles): DsaProfiles => Object.fromEntries(Object.entries(dsa).map(([k, v]) => [k, String(v ?? '').trim()]).filter(([, v]) => v)) as DsaProfiles;

export const DsaEditor = ({ client }: { client: GitHubClient }) => {
  const { file, loaded, draft, setDraft, status, dirty, save } = useDraft<DsaProfiles>(client, 'src/content/dsa.json', tidyDsa);
  if (file.state.status === 'error') return <ErrorList errors={[file.state.message]} />;
  if (!draft) return <Loading />;

  const platforms: { key: keyof DsaProfiles; label: string }[] = [
    { key: 'leetcode', label: 'LeetCode username' },
    { key: 'codeforces', label: 'Codeforces handle' },
    { key: 'codechef', label: 'CodeChef username' },
  ];
  const errors = Object.entries(tidyDsa(draft))
    .filter(([, v]) => !HANDLE.test(String(v)))
    .map(([k]) => `${k}: letters, digits, dot, dash and underscore only`);

  return (
    <div className="flex flex-col gap-6">
      <Panel
        title="DSA profiles"
        actions={<SaveActions dirty={dirty} disabled={errors.length > 0 || status.kind === 'saving'} onDiscard={() => setDraft(loaded)} onSave={() => save('content(dsa): update platform handles from admin')} />}
      >
        <div className="flex flex-col gap-5">
          <SaveNotice status={status} actionsUrl={client.actionsUrl} />
          <p className="text-sm text-secondary-text">Scores refresh from these profiles on every deploy and every six hours. Leave a field empty to hide that platform.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {platforms.map((p) => (
              <TextField key={p.key} label={p.label} value={draft[p.key] ?? ''} onChange={(v) => setDraft({ ...draft, [p.key]: v })} mono />
            ))}
          </div>
          <ErrorList errors={errors} />
        </div>
      </Panel>
      <ProfileCrawler client={client} hasUnsavedHandles={dirty} />
    </div>
  );
};
