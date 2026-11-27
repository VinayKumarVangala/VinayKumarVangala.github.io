import type { ThemeId } from '@/types';
import type { FsNode } from './vfs';

export type Tone = 'default' | 'dim' | 'error' | 'dir' | 'user' | 'path' | 'accent';

export interface Segment {
  text: string;
  tone?: Tone;
  href?: string;
}

export type OutputLine = Segment[];

export interface ShellEffects {
  clear?: boolean;
  openApp?: string;
  setTheme?: ThemeId;
  openUrl?: string;
  requestClose?: boolean;
  openBlogPost?: string;
}

export interface ShellEnv {
  themeId: ThemeId;
  uptimeMs: number;
  viewport: { width: number; height: number };
  repoCount: number;
  now: Date;
}

export interface ShellContext {
  fs: FsNode;
  cwd: string;
  history: string[];
  env: ShellEnv;
}

export interface CommandResult {
  lines: OutputLine[];
  cwd?: string;
  effects?: ShellEffects;
  /** Non-zero marks a failed command (used to stop a pipeline). */
  status?: number;
}

export interface CommandSpec {
  summary: string;
  usage: string;
  run: (args: string[], ctx: ShellContext, stdin: OutputLine[] | null) => CommandResult;
  /** Hidden from help and completion (easter eggs). */
  hidden?: boolean;
}

export const text = (value: string, tone?: Tone): OutputLine => [{ text: value, tone }];
export const lines = (value: string, tone?: Tone): OutputLine[] => value.split('\n').map((l) => text(l, tone));
export const plain = (line: OutputLine) => line.map((s) => s.text).join('');
