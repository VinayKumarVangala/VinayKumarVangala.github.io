import type { ComponentType } from 'react';
import {
  Binary,
  FileText,
  FolderKanban,
  GitPullRequest,
  Layers,
  Mail,
  Milestone,
  PenLine,
  Settings,
  SquareTerminal,
  User,
  type LucideIcon,
} from 'lucide-react';

export type AppId =
  | 'about'
  | 'experience'
  | 'projects'
  | 'open-source'
  | 'dsa'
  | 'stack'
  | 'blog'
  | 'terminal'
  | 'resume'
  | 'contact'
  | 'settings';

export interface AppDefinition {
  id: AppId;
  title: string;
  icon: LucideIcon;
  /** Extra words the launcher and terminal `open` accept. */
  alias: string[];
  /** One line shown in the launcher. */
  description: string;
  /** Apps without a finished screen stay off the dock, launcher and routes. */
  enabled: boolean;
  lazy?: () => Promise<{ default: ComponentType }>;
}

export const allApps: AppDefinition[] = [
  {
    id: 'about',
    title: 'About',
    icon: User,
    alias: ['me', 'profile', 'education'],
    description: 'Who I am, education and focus areas',
    enabled: true,
    lazy: () => import('@/applications/about/AboutApp').then((m) => ({ default: m.AboutApp })),
  },
  {
    id: 'experience',
    title: 'Experience',
    icon: Milestone,
    alias: ['work', 'timeline', 'career'],
    description: 'Work, training and community roles over time',
    enabled: true,
    lazy: () => import('@/applications/experience/ExperienceApp').then((m) => ({ default: m.ExperienceApp })),
  },
  {
    id: 'projects',
    title: 'Projects',
    icon: FolderKanban,
    alias: ['work', 'portfolio', 'case studies'],
    description: 'Things I have built',
    enabled: true,
    lazy: () => import('@/applications/projects/ProjectsApp').then((m) => ({ default: m.ProjectsApp })),
  },
  {
    id: 'open-source',
    title: 'Open Source',
    icon: GitPullRequest,
    alias: ['oss', 'github', 'contributions', 'community'],
    description: 'Contributions, community and GitHub activity',
    enabled: true,
    lazy: () => import('@/applications/open-source/OpenSourceApp').then((m) => ({ default: m.OpenSourceApp })),
  },
  {
    id: 'dsa',
    title: 'DSA',
    icon: Binary,
    alias: ['problem solving', 'leetcode', 'codeforces', 'codechef', 'algorithms'],
    description: 'LeetCode, Codeforces and CodeChef scores',
    enabled: true,
    lazy: () => import('@/applications/dsa/DSAApp').then((m) => ({ default: m.DSAApp })),
  },
  {
    id: 'stack',
    title: 'Stack',
    icon: Layers,
    alias: ['skills', 'technologies', 'certifications', 'credentials'],
    description: 'Skills map and credentials',
    enabled: true,
    lazy: () => import('@/applications/stack/StackApp').then((m) => ({ default: m.StackApp })),
  },
  {
    id: 'blog',
    title: 'Blog',
    icon: PenLine,
    alias: ['articles', 'posts', 'writing'],
    description: 'Articles I publish',
    enabled: true,
    lazy: () => import('@/applications/blog/BlogApp').then((m) => ({ default: m.BlogApp })),
  },
  {
    id: 'terminal',
    title: 'Terminal',
    icon: SquareTerminal,
    alias: ['console', 'shell', 'bash'],
    description: 'A shell over my portfolio',
    enabled: true,
    lazy: () => import('@/applications/terminal/TerminalApp').then((m) => ({ default: m.TerminalApp })),
  },
  {
    id: 'resume',
    title: 'Resume',
    icon: FileText,
    alias: ['cv', 'pdf'],
    description: 'Read or download my resume',
    enabled: true,
    lazy: () => import('@/applications/resume/ResumeApp').then((m) => ({ default: m.ResumeApp })),
  },
  {
    id: 'contact',
    title: 'Contact',
    icon: Mail,
    alias: ['email', 'mail', 'hire'],
    description: 'Ways to reach me',
    enabled: true,
    lazy: () => import('@/applications/contact/ContactApp').then((m) => ({ default: m.ContactApp })),
  },
  {
    id: 'settings',
    title: 'Settings',
    icon: Settings,
    alias: ['preferences', 'theme', 'config'],
    description: 'Theme and workspace preferences',
    enabled: true,
    lazy: () => import('@/applications/settings/SettingsApp').then((m) => ({ default: m.SettingsApp })),
  },
];

/** Enabled apps in dock order. */
export const apps = allApps.filter((app) => app.enabled && app.lazy);

export const appById = new Map<string, AppDefinition>(apps.map((app) => [app.id, app]));

export const findApp = (query: string): AppDefinition | undefined => {
  const q = query.trim().toLowerCase();
  return apps.find((app) => app.id === q || app.title.toLowerCase() === q || app.alias.includes(q));
};
