import { work } from '@/data/work';
import { education } from '@/data/education';
import { projects } from '@/data/projects';
import { certifications, certificationGroups } from '@/data/certifications';
import { profile } from '@/data/profile';
import { formatDuration, formatMonth, formatRange } from '@/lib/dates';

export const HOME = '/home/vinay';

export type FsNode =
  | { kind: 'dir'; children: Record<string, FsNode> }
  | { kind: 'file'; content: string; binary?: { openApp: string } };

const file = (content: string): FsNode => ({ kind: 'file', content });
const dir = (children: Record<string, FsNode>): FsNode => ({ kind: 'dir', children });

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const bulletList = (items: string[]) => items.map((item) => `  - ${item}`).join('\n');

const experienceFiles = Object.fromEntries(
  work.map((entry) => [
    `${entry.id}.txt`,
    file(
      [
        entry.role,
        entry.organization,
        `${formatRange(entry.start, entry.end)} (${formatDuration(entry.start, entry.end)}) · ${entry.type}`,
        '',
        bulletList(entry.bullets),
      ].join('\n'),
    ),
  ]),
);

const educationFiles = Object.fromEntries(
  education.map((entry) => [
    `${entry.id}.txt`,
    file(
      [
        entry.field ? `${entry.qualification}, ${entry.field}` : entry.qualification,
        `${entry.institution}, ${entry.location}`,
        entry.status === 'in-progress' ? `Expected ${formatMonth(entry.end)}` : `Completed ${formatMonth(entry.end)}`,
      ].join('\n'),
    ),
  ]),
);

const projectFiles = Object.fromEntries(
  projects.map((project) => [
    `${project.id}.md`,
    file(
      [
        `# ${project.name}${project.subtitle ? ` (${project.subtitle})` : ''}`,
        project.inProgress ? 'Status: in progress' : null,
        '',
        bulletList(project.bullets),
        '',
        `Stack: ${project.stack.join(', ')}`,
        project.demoUrl ? `Demo: ${project.demoUrl}` : null,
      ]
        .filter((line) => line !== null)
        .join('\n'),
    ),
  ]),
);

const certificationFiles = Object.fromEntries(
  certificationGroups.map((group) => [
    `${slugify(group)}.txt`,
    file(
      [
        group,
        '',
        ...certifications.filter((c) => c.group === group).map((c) => `  - ${c.title} (${c.issuer})`),
      ].join('\n'),
    ),
  ]),
);

const contactLines = () => {
  const email = profile.email;
  const linkedin = profile.socialLinks.find((l) => l.icon === 'linkedin')?.url ?? '';
  const github = profile.socialLinks.find((l) => l.icon === 'github')?.url ?? '';
  return [`Email     ${email}`, `LinkedIn  ${linkedin}`, `GitHub    ${github}`, 'Location  Hyderabad, Telangana'].join('\n');
};

export const createFileSystem = (): FsNode =>
  dir({
    home: dir({
      vinay: dir({
        projects: dir(projectFiles),
        experience: dir(experienceFiles),
        education: dir(educationFiles),
        certifications: dir(certificationFiles),
        blog: dir({}),
        'contact.txt': file(contactLines()),
        'resume.pdf': { kind: 'file', content: '', binary: { openApp: 'resume' } },
      }),
    }),
  });

/** Resolves `target` against `cwd`. Supports ~, ., .., absolute paths and trailing slashes. */
export const resolvePath = (cwd: string, target = '~'): string => {
  const expanded = target === '~' || target.startsWith('~/') ? HOME + target.slice(1) : target;
  const parts = (expanded.startsWith('/') ? expanded : `${cwd}/${expanded}`).split('/');
  const stack: string[] = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') stack.pop();
    else stack.push(part);
  }
  return `/${stack.join('/')}`;
};

export const lookup = (root: FsNode, path: string): FsNode | null => {
  let node: FsNode = root;
  for (const part of path.split('/').filter(Boolean)) {
    if (node.kind !== 'dir') return null;
    const next: FsNode | undefined = node.children[part];
    if (!next) return null;
    node = next;
  }
  return node;
};

/** '/home/vinay/projects' becomes '~/projects'. */
export const displayPath = (path: string) => (path === HOME ? '~' : path.startsWith(`${HOME}/`) ? `~${path.slice(HOME.length)}` : path);
