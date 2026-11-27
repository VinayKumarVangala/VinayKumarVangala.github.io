import { create } from 'zustand';

export interface BlogTocEntry {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  cover?: string;
  draft: boolean;
  readingMinutes: number;
  toc: BlogTocEntry[];
}

// Written by scripts/build-blog.ts. Globs rather than imports, so a fresh clone without
// generated files still type-checks and simply shows no posts.
const indexModules = import.meta.glob<{ posts: BlogPost[] }>('/src/generated/blog/index.json', { eager: true, import: 'default' });
const htmlModules = import.meta.glob<string>('/src/generated/blog/posts/*.html', { query: '?raw', import: 'default' });

export const blogPosts: BlogPost[] = Object.values(indexModules)[0]?.posts ?? [];

export const findPost = (slug: string) => blogPosts.find((p) => p.slug === slug);

export const loadPostHtml = async (slug: string) => (await htmlModules[`/src/generated/blog/posts/${slug}.html`]?.()) ?? null;

export const blogTags = Array.from(new Set(blogPosts.flatMap((p) => p.tags))).sort();

export const formatPostDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** The post open in the Blog window; null shows the list. Driven by #/blog/<slug> and by the terminal. */
export const useBlogRoute = create<{ slug: string | null; setSlug: (slug: string | null) => void }>((set) => ({
  slug: null,
  setSlug: (slug) => set({ slug }),
}));
