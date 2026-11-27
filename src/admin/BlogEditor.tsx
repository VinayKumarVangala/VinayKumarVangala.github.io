import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/shared/Button';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Checkbox, SegmentedControl } from '@/components/controls';
import { cn } from '@/lib/utils';
import '@/applications/blog/blog.css';
import type { DirEntry, GitHubClient } from './github';
import { parsePost, serializePost, slugify, validatePost, type PostFile } from './frontmatter';
import { describeError } from './useRepoFile';
import { ErrorList, Loading, Panel, SaveNotice, TextArea, TextField, type SaveStatus } from './ui';

const BLOG_DIR = 'content/blog';
const today = () => new Date().toISOString().slice(0, 10);
const blankPost = (): PostFile => ({ title: '', date: today(), summary: '', tags: [], cover: '', draft: true, body: '' });

type Open = { kind: 'none' } | { kind: 'new' } | { kind: 'existing'; slug: string; sha: string };

const Preview = ({ markdown }: { markdown: string }) => {
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    // The Markdown pipeline is only needed here, so it loads on first preview.
    void import('../../scripts/blog/render').then(({ renderPost }) => renderPost(markdown)).then((r) => !cancelled && setHtml(r.html));
    return () => {
      cancelled = true;
    };
  }, [markdown]);
  if (html === null) return <Loading />;
  return <div className="article min-h-[320px] rounded-md border border-border bg-background p-6" dangerouslySetInnerHTML={{ __html: html }} />;
};

export const BlogEditor = ({ client }: { client: GitHubClient }) => {
  const [posts, setPosts] = useState<DirEntry[] | null>(null);
  const [listError, setListError] = useState('');
  const [open, setOpen] = useState<Open>({ kind: 'none' });
  const [post, setPost] = useState<PostFile>(blankPost);
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [status, setStatus] = useState<SaveStatus>({ kind: 'idle' });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const entries = await client.listDir(BLOG_DIR);
      setPosts(entries.filter((e) => e.type === 'file' && e.name.endsWith('.md') && !e.name.startsWith('_') && e.name !== 'README.md'));
    } catch (error) {
      setListError(describeError(error));
    }
  }, [client]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const startNew = () => {
    setOpen({ kind: 'new' });
    setPost(blankPost());
    setSlug('');
    setSlugTouched(false);
    setMode('write');
    setStatus({ kind: 'idle' });
  };

  const openPost = async (entry: DirEntry) => {
    setStatus({ kind: 'idle' });
    try {
      const file = await client.getFile(entry.path);
      setPost(parsePost(file.text));
      setSlug(entry.name.replace(/\.md$/, ''));
      setOpen({ kind: 'existing', slug: entry.name.replace(/\.md$/, ''), sha: file.sha });
      setMode('write');
    } catch (error) {
      setStatus({ kind: 'error', message: describeError(error) });
    }
  };

  const effectiveSlug = open.kind === 'new' && !slugTouched ? slugify(post.title) : slug;
  const errors = useMemo(() => {
    const problems = validatePost(post, effectiveSlug);
    if (open.kind === 'new' && posts?.some((p) => p.name === `${effectiveSlug}.md`)) problems.push('A post with this URL slug already exists');
    return problems;
  }, [post, effectiveSlug, open.kind, posts]);

  const save = async () => {
    setStatus({ kind: 'saving' });
    try {
      const path = `${BLOG_DIR}/${effectiveSlug}.md`;
      const verb = open.kind === 'new' ? 'add' : 'update';
      const result = await client.putFile(path, { text: serializePost(post) }, `content(blog): ${verb} "${post.title.trim()}"`, open.kind === 'existing' ? open.sha : undefined);
      setOpen({ kind: 'existing', slug: effectiveSlug, sha: result.sha });
      setSlug(effectiveSlug);
      setStatus({ kind: 'saved', commitUrl: result.commitUrl });
      await refresh();
    } catch (error) {
      setStatus({ kind: 'error', message: describeError(error) });
    }
  };

  const remove = async () => {
    if (open.kind !== 'existing') return;
    setConfirmDelete(false);
    setStatus({ kind: 'saving' });
    try {
      const { commitUrl } = await client.deleteFile(`${BLOG_DIR}/${open.slug}.md`, open.sha, `content(blog): remove "${post.title.trim()}"`);
      setOpen({ kind: 'none' });
      setStatus({ kind: 'saved', commitUrl });
      await refresh();
    } catch (error) {
      setStatus({ kind: 'error', message: describeError(error) });
    }
  };

  const set = <K extends keyof PostFile>(key: K, value: PostFile[K]) => setPost({ ...post, [key]: value });

  return (
    <Panel
      title="Blog"
      actions={
        <Button size="sm" onClick={startNew}>
          <Plus className="h-4 w-4" aria-hidden="true" /> New post
        </Button>
      }
    >
      <div className="mb-4">
        <SaveNotice status={status} actionsUrl={client.actionsUrl} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(220px,280px)_1fr]">
        <div>
          {listError && <ErrorList errors={[listError]} />}
          {posts === null && !listError && <Loading />}
          {posts?.length === 0 && <p className="text-sm text-secondary-text">No posts yet.</p>}
          {posts && posts.length > 0 && (
            <ul className="flex flex-col overflow-hidden rounded-md border border-border" aria-label="Posts">
              {posts.map((entry) => {
                const entrySlug = entry.name.replace(/\.md$/, '');
                const active = open.kind === 'existing' && open.slug === entrySlug;
                return (
                  <li key={entry.sha} className="border-b border-border last:border-b-0">
                    <button
                      type="button"
                      aria-current={active}
                      onClick={() => void openPost(entry)}
                      className={cn('w-full px-3 py-2 text-left font-mono text-[13px] text-primary-text hover:bg-surface-raised', active && 'bg-accent/15')}
                    >
                      {entrySlug}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {open.kind === 'none' ? (
          <p className="text-sm text-secondary-text">Open a post on the left, or start a new one. New posts start as drafts, which the site does not publish.</p>
        ) : (
          <div className="flex min-w-0 flex-col gap-4">
            <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
              <TextField label="Title" value={post.title} onChange={(v) => set('title', v)} required />
              <TextField label="Date" type="date" value={post.date} onChange={(v) => set('date', v)} required />
            </div>
            <TextArea label="Summary" value={post.summary} onChange={(v) => set('summary', v)} rows={2} required help="One or two sentences for the list and the feed" />
            <div className="grid gap-4 md:grid-cols-3">
              {open.kind === 'new' ? (
                <TextField
                  label="URL slug"
                  value={effectiveSlug}
                  onChange={(v) => {
                    setSlugTouched(true);
                    setSlug(v);
                  }}
                  mono
                  help="Fixed once published"
                />
              ) : (
                <TextField label="URL slug" value={slug} onChange={() => undefined} mono help="Fixed once published" />
              )}
              <TextField label="Tags" value={post.tags.join(', ')} onChange={(v) => set('tags', v.split(','))} help="Comma separated" />
              <TextField label="Cover image" value={post.cover} onChange={(v) => set('cover', v)} mono help="Optional path, e.g. media/blog/cover.webp" />
            </div>
            <Checkbox label="Draft (not published)" checked={post.draft} onChange={(v) => set('draft', v)} />

            <div className="flex items-center justify-between gap-3">
              <SegmentedControl
                label="Editor mode"
                value={mode}
                onChange={setMode}
                size="sm"
                segments={[
                  { value: 'write', label: 'Write' },
                  { value: 'preview', label: 'Preview' },
                ]}
              />
              <span className="font-mono text-[11px] text-muted-text">Markdown with GitHub tables and code fences</span>
            </div>
            {mode === 'write' ? (
              <TextArea label="Article" value={post.body} onChange={(v) => set('body', v)} rows={20} mono required />
            ) : (
              <Preview markdown={post.body} />
            )}

            <ErrorList errors={errors} />
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" onClick={save} disabled={errors.length > 0 || status.kind === 'saving'}>
                <Save className="h-4 w-4" aria-hidden="true" /> {open.kind === 'new' ? 'Create post on GitHub' : 'Save to GitHub'}
              </Button>
              {open.kind === 'existing' && (
                <Button variant="danger" className="ml-auto" onClick={() => setConfirmDelete(true)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete post
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
      <ConfirmDialog
        open={confirmDelete}
        title={`Delete "${post.title}"?`}
        body="This commits the deletion to GitHub. The post leaves the site on the next deploy; git history keeps a copy."
        confirmLabel="Delete post"
        danger
        onConfirm={() => void remove()}
        onCancel={() => setConfirmDelete(false)}
      />
    </Panel>
  );
};
