import { useMemo, useState } from 'react';
import { ExternalLink, LogOut } from 'lucide-react';
import { COLLECTIONS } from '@/content/schema';
import { Button } from '@/components/shared/Button';
import { Checkbox } from '@/components/controls';
import { cn } from '@/lib/utils';
import { DEFAULT_TARGET, GitHubClient } from './github';
import { clearToken, loadToken, saveToken } from './session';
import { describeError } from './useRepoFile';
import { CollectionEditor } from './CollectionEditor';
import { OrgLogoUpload } from './OrgLogoUpload';
import { DsaEditor, SiteEditor } from './SiteEditor';
import { BlogEditor } from './BlogEditor';
import { ErrorList, TextField } from './ui';

const SECTIONS = [
  { id: 'site', label: 'Profile and copy' },
  { id: 'blog', label: 'Blog' },
  { id: 'work', label: 'Experience' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'community', label: 'Community roles' },
  { id: 'orgs', label: 'Organisations and logos' },
  { id: 'dsa', label: 'DSA profiles' },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

const TOKEN_HELP_URL = `https://github.com/settings/personal-access-tokens/new`;

const SignIn = ({ onSignedIn }: { onSignedIn: (client: GitHubClient, login: string) => void }) => {
  const [token, setToken] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setError('');
    const client = new GitHubClient(token.trim());
    try {
      const login = await client.verify();
      saveToken(token.trim(), remember);
      onSignedIn(client, login);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setChecking(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-[560px] flex-col justify-center gap-6 px-6 py-12">
      <div>
        <p className="font-mono text-xs text-muted-text">
          {DEFAULT_TARGET.owner}/{DEFAULT_TARGET.repo} · {DEFAULT_TARGET.branch}
        </p>
        <h1 className="mt-2 text-[28px] font-semibold text-primary-text">Workspace admin</h1>
        <p className="mt-2 text-sm leading-relaxed text-secondary-text">
          Edits are committed to the repository with your GitHub token, and the site republishes after each commit. The token stays in this browser and is sent only to
          api.github.com.
        </p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5">
        <TextField label="Fine-grained personal access token" type="password" value={token} onChange={setToken} mono help="Repository access: only this repository. Permissions: Contents, read and write." />
        <Checkbox label="Remember on this device" checked={remember} onChange={setRemember} />
        {error && <ErrorList errors={[error]} />}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="primary" disabled={!token.trim() || checking}>
            {checking ? 'Checking' : 'Sign in'}
          </Button>
          <a href={TOKEN_HELP_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-accent hover:underline">
            Create a token <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </form>
    </main>
  );
};

const SectionView = ({ section, client }: { section: SectionId; client: GitHubClient }) => {
  if (section === 'site') return <SiteEditor client={client} />;
  if (section === 'dsa') return <DsaEditor client={client} />;
  if (section === 'blog') return <BlogEditor client={client} />;
  if (section === 'orgs') return <CollectionEditor client={client} spec={COLLECTIONS.orgs} renderExtra={(item) => <OrgLogoUpload client={client} slug={String(item.slug ?? '')} />} />;
  return <CollectionEditor client={client} spec={COLLECTIONS[section]} />;
};

const sectionFromHash = (): SectionId => {
  const id = window.location.hash.replace('#', '');
  return SECTIONS.some((s) => s.id === id) ? (id as SectionId) : 'site';
};

export const AdminApp = () => {
  const storedToken = useMemo(loadToken, []);
  const [session, setSession] = useState<{ client: GitHubClient; login: string } | null>(() => (storedToken ? { client: new GitHubClient(storedToken), login: '' } : null));
  const [section, setSection] = useState<SectionId>(sectionFromHash);

  if (!session) return <SignIn onSignedIn={(client, login) => setSession({ client, login })} />;

  const choose = (id: SectionId) => {
    setSection(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-border bg-surface md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-2 px-4 py-4">
          <div>
            <p className="text-sm font-semibold text-primary-text">Workspace admin</p>
            <p className="font-mono text-[11px] text-muted-text">branch {session.client.target.branch}</p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            aria-label="Sign out"
            onClick={() => {
              clearToken();
              setSession(null);
            }}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <nav aria-label="Content sections" className="flex gap-1 overflow-x-auto px-2 pb-3 md:flex-col md:overflow-visible">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-current={section === s.id ? 'page' : undefined}
              onClick={() => choose(s.id)}
              className={cn(
                'shrink-0 rounded-md px-3 py-2 text-left text-sm text-secondary-text hover:bg-surface-raised hover:text-primary-text',
                section === s.id && 'bg-accent/15 text-primary-text',
              )}
            >
              {s.label}
            </button>
          ))}
        </nav>
        <a href={import.meta.env.BASE_URL} className="hidden px-5 py-2 text-[13px] text-accent hover:underline md:block">
          Open the site
        </a>
      </aside>
      <main className="min-w-0 p-4 md:p-8">
        <SectionView key={section} section={section} client={session.client} />
      </main>
    </div>
  );
};
