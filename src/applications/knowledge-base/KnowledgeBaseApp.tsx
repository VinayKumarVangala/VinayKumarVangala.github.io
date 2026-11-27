import { useState } from 'react';
import { Card, Badge } from '@/components/shared';
import { Search, Copy } from 'lucide-react';
import { Button } from '@/components/shared/Button';

const articles = [
  {
    id: 'linux-basics',
    title: 'Linux Basics for Engineers',
    category: 'Linux',
    summary: 'Essential Linux commands, permissions, and shell scripting for daily engineering work.',
    readTime: '5 min',
    date: '2026-01-10',
  },
  {
    id: 'rest-api-design',
    title: 'REST API Design Principles',
    category: 'Backend Engineering',
    summary: 'Resource-oriented design, status codes, versioning, and idempotency.',
    readTime: '7 min',
    date: '2026-02-15',
  },
  {
    id: 'aws-iam',
    title: 'AWS IAM Fundamentals',
    category: 'Cloud',
    summary: 'Users, groups, roles, policies, and least-privilege access on AWS.',
    readTime: '6 min',
    date: '2026-03-05',
  },
  {
    id: 'ci-cd-github-actions',
    title: 'CI/CD with GitHub Actions',
    category: 'DevOps',
    summary: 'Building, testing, and deploying with GitHub Actions workflows.',
    readTime: '8 min',
    date: '2026-04-20',
  },
  {
    id: 'network-forensics',
    title: 'Web Log Analysis & Forensics',
    category: 'Cybersecurity',
    summary: 'Analyzing web server logs for attack detection and incident response.',
    readTime: '9 min',
    date: '2026-05-12',
  },
];

export const KnowledgeBaseApp = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [openArticle, setOpenArticle] = useState<string | null>(null);

  const categories = Array.from(new Set(articles.map((a) => a.category)));
  const filtered = articles.filter((a) => {
    if (category !== 'all' && a.category !== category) return false;
    const q = search.toLowerCase();
    return a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q);
  });

  if (openArticle) {
    const article = articles.find((a) => a.id === openArticle);
    return (
      <div className="h-full flex flex-col overflow-hidden p-4">
        <button
          onClick={() => setOpenArticle(null)}
          className="mb-4 text-sm text-accent hover:underline"
        >
          ◀ Back to articles
        </button>
        <Card raised padded className="flex-1 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-primary-text">{article?.title}</h2>
              <div className="flex items-center gap-2 text-xs text-muted-text mt-1">
                <Badge variant="muted">{article?.category}</Badge>
                <span>{article?.readTime}</span>
                <span>{new Date(article?.date ?? '').toLocaleDateString()}</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigator.clipboard.writeText(article?.title || '')}
            >
              <Copy className="w-3 h-3 mr-1" /> Copy title
            </Button>
          </div>
          <p className="text-secondary-text leading-relaxed mb-4">
            {article?.summary}
          </p>
          <div className="bg-[#171C19] rounded-lg border border-border p-4 font-mono text-sm">
            {`// Example code block\n// Syntax highlighting would be applied here\nconsole.log('Hello, workspace!');`}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 gap-6">
      <Card raised padded>
        <h2 className="font-semibold text-primary-text mb-2">Knowledge Base</h2>
        <p className="text-secondary-text">Technical notes and learning resources.</p>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-text" />
          <input
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-surface text-primary-text focus:outline-none focus:ring-accent"
            placeholder="Search articles..."
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1 overflow-x-auto">
          <Button
            variant={category === 'all' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setCategory('all')}
          >
            All
          </Button>
          {categories.map((c) => (
            <Button
              key={c}
              variant={category === c ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setCategory(c)}
            >
              {c}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((a) => (
          <Card
            key={a.id}
            raised
            padded
            className="cursor-pointer group hover:border-accent transition-colors"
            onClick={() => setOpenArticle(a.id)}
          >
            <div className="flex items-center justify-between mb-2">
              <Badge variant="muted" className="text-[10px]">
                {a.category}
              </Badge>
            </div>
            <h4 className="font-medium text-primary-text group-hover:text-accent transition-colors mb-1">
              {a.title}
            </h4>
            <p className="text-xs text-secondary-text line-clamp-2 mb-3">
              {a.summary}
            </p>
            <div className="flex items-center justify-between text-xs text-muted-text">
              <span>{a.readTime}</span>
              <span>{new Date(a.date).toLocaleDateString()}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
