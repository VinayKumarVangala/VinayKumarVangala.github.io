import '@fontsource-variable/source-serif-4/wght.css';
import './blog.css';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Link2, Rss, Search } from 'lucide-react';
import { SegmentedControl } from '@/components/controls';
import { Button } from '@/components/shared/Button';
import { useElementWidth } from '@/lib/useElementWidth';
import { cn } from '@/lib/utils';
import { blogPosts, blogTags, findPost, formatPostDate, loadPostHtml, useBlogRoute, type BlogPost } from './blogData';

const openPost = (slug: string | null) => {
  useBlogRoute.getState().setSlug(slug);
  window.history.replaceState(null, '', slug ? `#/blog/${slug}` : '#/app/blog');
};

const EmptyState = () => (
  <div className="flex h-full flex-col items-center justify-center gap-4 p-10 text-center">
    <svg width="132" height="104" viewBox="0 0 132 104" aria-hidden="true">
      <rect x="18" y="10" width="78" height="88" rx="6" fill="var(--color-surface-raised)" stroke="var(--color-border)" />
      {[28, 40, 52, 64].map((y, i) => (
        <rect key={y} x="30" y={y} width={i === 3 ? 30 : 54} height="4" rx="2" fill="var(--color-border)" />
      ))}
      <path d="M84 78 L118 22 L126 27 L92 83 Z" fill="var(--color-accent)" opacity="0.9" />
      <path d="M84 78 L92 83 L82 90 Z" fill="var(--color-primary-text)" opacity="0.7" />
    </svg>
    <h2 className="section-title text-primary-text">First article is on its way</h2>
    <p className="max-w-sm text-sm text-secondary-text">Notes on backend systems, infrastructure and the things I build will appear here.</p>
  </div>
);

const PostRow = ({ post }: { post: BlogPost }) => (
  <li>
    <button
      type="button"
      onClick={() => openPost(post.slug)}
      className="grid w-full gap-1 rounded-md px-3 py-3 text-left transition-colors hover:bg-surface-raised/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent sm:grid-cols-[110px_1fr]"
    >
      <time dateTime={post.date} className="font-mono text-xs tabular-nums text-muted-text sm:pt-0.5">
        {formatPostDate(post.date)}
      </time>
      <span>
        <span className="block text-base font-semibold text-primary-text">
          {post.title}
          {post.draft && <span className="ml-2 rounded-sm border border-warning/60 px-1 font-mono text-[10px] uppercase text-warning">Draft</span>}
        </span>
        <span className="block text-sm text-secondary-text">{post.summary}</span>
        <span className="mt-1 block font-mono text-[11px] text-muted-text">
          {post.readingMinutes} min read{post.tags.length ? ` · ${post.tags.join(', ')}` : ''}
        </span>
      </span>
    </button>
  </li>
);

const PostList = () => {
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('all');
  if (!blogPosts.length) return <EmptyState />;

  const q = query.trim().toLowerCase();
  const visible = blogPosts.filter(
    (p) => (tag === 'all' || p.tags.includes(tag)) && (!q || `${p.title} ${p.summary} ${p.tags.join(' ')}`.toLowerCase().includes(q)),
  );
  const [hero, ...rest] = visible;
  const filtering = Boolean(q) || tag !== 'all';

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title text-primary-text">Writing</h2>
        <div className="flex items-center gap-2">
          <label className="relative">
            <span className="sr-only">Search articles</span>
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-text" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="h-8 w-44 rounded-md border border-border bg-surface pl-8 pr-2 text-[13px] text-primary-text placeholder:text-muted-text"
            />
          </label>
          <a href={`${import.meta.env.BASE_URL}rss.xml`} aria-label="RSS feed" title="RSS feed" className="flex h-8 w-8 items-center justify-center rounded-md border border-border text-secondary-text hover:text-primary-text">
            <Rss className="h-4 w-4" />
          </a>
        </div>
      </div>
      {blogTags.length > 0 && (
        <div className="-mx-5 overflow-x-auto px-5">
          <SegmentedControl label="Tag" size="sm" value={tag} onChange={setTag} segments={[{ value: 'all', label: 'All' }, ...blogTags.map((t) => ({ value: t, label: t }))]} />
        </div>
      )}
      {!visible.length && <p className="py-8 text-center text-sm text-muted-text">No article matches.</p>}
      {hero && !filtering && (
        <button
          type="button"
          onClick={() => openPost(hero.slug)}
          className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-5 text-left transition-colors hover:border-accent/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="meta-label">Latest · {formatPostDate(hero.date)}</span>
          <span className="font-serif text-2xl font-semibold leading-snug text-primary-text">{hero.title}</span>
          <span className="text-[15px] text-secondary-text">{hero.summary}</span>
          <span className="font-mono text-[11px] text-muted-text">{hero.readingMinutes} min read</span>
        </button>
      )}
      <ul aria-label="Articles" className="flex flex-col divide-y divide-border/70">
        {(filtering ? visible : rest).map((post) => (
          <PostRow key={post.slug} post={post} />
        ))}
      </ul>
    </div>
  );
};

/** Adds a copy button to every code block of the rendered article. */
const useCodeCopyButtons = (container: React.RefObject<HTMLElement>, html: string | null) => {
  useEffect(() => {
    const root = container.current;
    if (!root || !html) return;
    const buttons: HTMLButtonElement[] = [];
    root.querySelectorAll('pre').forEach((pre) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'code-copy';
      button.textContent = 'Copy';
      button.setAttribute('aria-label', 'Copy code');
      button.addEventListener('click', async () => {
        await navigator.clipboard.writeText(pre.querySelector('code')?.textContent ?? pre.textContent ?? '');
        button.textContent = 'Copied';
        window.setTimeout(() => (button.textContent = 'Copy'), 1500);
      });
      pre.appendChild(button);
      buttons.push(button);
    });
    return () => buttons.forEach((b) => b.remove());
  }, [container, html]);
};

const Reader = ({ post }: { post: BlogPost }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(rootRef);
  const [html, setHtml] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [paper, setPaper] = useState(() => window.localStorage.getItem('vk-reader-mode') === 'paper');
  const [copied, setCopied] = useState(false);
  const index = blogPosts.findIndex((p) => p.slug === post.slug);
  const newer = blogPosts[index - 1];
  const older = blogPosts[index + 1];

  useEffect(() => {
    let cancelled = false;
    setHtml(null);
    loadPostHtml(post.slug).then((content) => !cancelled && setHtml(content));
    const scroller = rootRef.current?.closest('.app-body');
    if (scroller) scroller.scrollTop = 0;
    return () => {
      cancelled = true;
    };
  }, [post.slug]);

  useEffect(() => {
    const scroller = rootRef.current?.closest('.app-body');
    if (!scroller) return;
    const update = () => {
      const max = scroller.scrollHeight - scroller.clientHeight;
      setProgress(max > 0 ? scroller.scrollTop / max : 1);
    };
    update();
    scroller.addEventListener('scroll', update, { passive: true });
    return () => scroller.removeEventListener('scroll', update);
  }, [html]);

  useCodeCopyButtons(articleRef, html);

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#/blog/${post.slug}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const showToc = width >= 1000 && post.toc.length > 1;

  return (
    <div ref={rootRef} data-reader={paper ? 'paper' : 'dark'} className="min-h-full">
      <div className="sticky top-0 z-10 h-0.5 bg-transparent" role="progressbar" aria-label="Reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
        <div className="h-full bg-accent transition-[width] duration-100" style={{ width: `${progress * 100}%` }} />
      </div>
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <Button variant="ghost" size="sm" onClick={() => openPost(null)}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All articles
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={copyLink}>
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy link'}
          </Button>
          <SegmentedControl
            label="Reader mode"
            size="sm"
            value={paper ? 'paper' : 'dark'}
            onChange={(mode) => {
              setPaper(mode === 'paper');
              window.localStorage.setItem('vk-reader-mode', mode);
            }}
            segments={[
              { value: 'dark', label: 'Dark' },
              { value: 'paper', label: 'Paper' },
            ]}
          />
        </div>
      </div>
      <div className={cn('mx-auto flex gap-10 px-5 pb-12 pt-6', showToc ? 'max-w-5xl' : 'max-w-[72ch]')}>
        <article aria-labelledby="post-title" className="min-w-0 flex-1">
          <header className="mb-8 max-w-[68ch]">
            <p className="font-mono text-xs text-muted-text">
              <time dateTime={post.date}>{formatPostDate(post.date)}</time> · {post.readingMinutes} min read
            </p>
            <h1 id="post-title" className="mt-2 font-serif text-[34px] font-semibold leading-tight text-primary-text">
              {post.title}
            </h1>
            <p className="mt-3 font-serif text-lg text-secondary-text">{post.summary}</p>
          </header>
          {html === null ? (
            <p className="font-mono text-xs text-muted-text">Loading</p>
          ) : (
            <div ref={articleRef} className="article" dangerouslySetInnerHTML={{ __html: html }} />
          )}
          {(newer || older) && (
            <nav aria-label="More articles" className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
              {older ? (
                <button type="button" onClick={() => openPost(older.slug)} className="rounded-md border border-border p-3 text-left hover:border-accent/60">
                  <span className="meta-label flex items-center gap-1">
                    <ArrowLeft className="h-3 w-3" aria-hidden="true" /> Previous
                  </span>
                  <span className="text-sm font-medium text-primary-text">{older.title}</span>
                </button>
              ) : (
                <span />
              )}
              {newer && (
                <button type="button" onClick={() => openPost(newer.slug)} className="rounded-md border border-border p-3 text-right hover:border-accent/60">
                  <span className="meta-label flex items-center justify-end gap-1">
                    Next <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-medium text-primary-text">{newer.title}</span>
                </button>
              )}
            </nav>
          )}
        </article>
        {showToc && (
          <nav aria-label="On this page" className="sticky top-6 hidden h-fit w-52 shrink-0 lg:block">
            <p className="meta-label mb-2">On this page</p>
            <ul className="flex flex-col gap-1.5 border-l border-border text-[13px]">
              {post.toc.map((entry) => (
                <li key={entry.id} className={entry.depth === 3 ? 'pl-6' : 'pl-3'}>
                  <a
                    href={`#/blog/${post.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(entry.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="text-secondary-text hover:text-primary-text"
                  >
                    {entry.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
};

export const BlogApp = () => {
  const slug = useBlogRoute((s) => s.slug);
  const post = slug ? findPost(slug) : undefined;
  return post ? <Reader post={post} /> : <PostList />;
};
