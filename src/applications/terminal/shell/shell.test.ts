import { describe, it, expect } from 'vitest';
import { complete, execute, expandHistory, parse, promptText } from './shell';
import { HOME, createFileSystem, resolvePath } from './vfs';
import { plain, type ShellContext } from './types';

const ctx = (overrides: Partial<ShellContext> = {}): ShellContext => ({
  fs: createFileSystem(),
  cwd: HOME,
  history: [],
  env: { themeId: 'obsidian', uptimeMs: 125_000, viewport: { width: 1440, height: 900 }, repoCount: 0, now: new Date(2026, 10, 27, 15, 0) },
  ...overrides,
});

const run = (input: string, overrides?: Partial<ShellContext>) => execute(input, ctx(overrides));
const output = (input: string, overrides?: Partial<ShellContext>) => run(input, overrides).lines.map(plain).join('\n');

describe('prompt', () => {
  it('has no stray space', () => {
    expect(promptText(HOME)).toBe('vinay@workspace:~$');
    expect(promptText(`${HOME}/projects`)).toBe('vinay@workspace:~/projects$');
  });
});

describe('paths and parsing', () => {
  it('resolves ~, .., and absolute paths', () => {
    expect(resolvePath(`${HOME}/projects`, '..')).toBe(HOME);
    expect(resolvePath('/', '~/experience/')).toBe(`${HOME}/experience`);
    expect(resolvePath(HOME, '/home')).toBe('/home');
  });

  it('splits pipelines and keeps quoted text together', () => {
    expect(parse('cat "a b" | grep -i x')).toEqual([['cat', 'a b'], ['grep', '-i', 'x']]);
  });

  it('expands !! from history', () => {
    expect(expandHistory('sudo !!', ['ls'])).toBe('sudo ls');
    expect(expandHistory('!!', [])).toBeNull();
  });
});

describe('commands', () => {
  it('ls lists the home directory with directories marked', () => {
    const [line] = run('ls').lines;
    expect(plain(line)).toBe('blog  certifications  contact.txt  education  experience  projects  resume.pdf');
    expect(line.find((s) => s.text === 'projects')?.tone).toBe('dir');
    expect(line.find((s) => s.text === 'contact.txt')?.tone).toBe('default');
  });

  it('cd changes directory and pwd reports it', () => {
    const result = run('cd experience');
    expect(result.cwd).toBe(`${HOME}/experience`);
    expect(output('pwd', { cwd: result.cwd })).toBe(`${HOME}/experience`);
    expect(output('cd nowhere')).toBe('cd: nowhere: No such file or directory');
  });

  it('cat prints real resume content', () => {
    const text = output('cat experience/hyderabad-city-police.txt');
    expect(text).toContain('Software Engineer Intern, IT Systems and Automation');
    expect(text).toContain('Hyderabad City Police, IT Cell');
    expect(text).toContain('Developed software solutions to automate field operations and digitize manual workflows.');
  });

  it('reports errors the way bash does', () => {
    expect(output('foo')).toBe('bash: foo: command not found');
    expect(output('cat x')).toBe('cat: x: No such file or directory');
    expect(output('cat projects')).toBe('cat: projects: Is a directory');
  });

  it('pipes into grep and head', () => {
    expect(output('cat experience/viswam-ai.txt | grep -i bert')).toBe(
      '  - Trained and fine-tuned transformer models (BERT, GPT) for Indic languages.',
    );
    expect(run('ls -l projects | head -n 3').lines).toHaveLength(3);
  });

  it('supports aliases', () => {
    expect(run('..', { cwd: `${HOME}/projects` }).cwd).toBe(HOME);
    expect(output('ll')).toContain('drwxr-xr-x');
  });

  it('neofetch shows real fields and hides a zero repo count', () => {
    const text = output('neofetch');
    expect(text).toContain('Theme: Obsidian');
    expect(text).toContain('Role: Software Engineer Intern, IT Systems and Automation, Hyderabad City Police, IT Cell');
    expect(text).toContain('Uptime: 2 min');
    expect(text).not.toContain('Repos');
    expect(output('neofetch', { env: { ...ctx().env, repoCount: 12 } })).toContain('Repos: 12');
  });

  it('opens apps and switches themes through effects', () => {
    expect(run('open cv').effects.openApp).toBe('resume');
    expect(output('open nope')).toContain('open: nope: no such app');
    expect(run('theme mist').effects.setTheme).toBe('mist');
    expect(run('clear').effects.clear).toBe(true);
  });

  it('never prints a phone number', () => {
    expect(output('cat contact.txt')).not.toMatch(/\+91|\d{10}/);
  });

  it('has the easter eggs', () => {
    const hire = run('sudo hire vinay').lines;
    expect(hire.flat().some((s) => s.href?.startsWith('mailto:'))).toBe(true);
    expect(output('rm -rf /')).toContain('Nice try');
  });

  it('man and history', () => {
    expect(output('man ls')).toContain('ls - list directory contents');
    expect(output('history', { history: ['ls', 'pwd'] })).toContain('2  pwd');
  });
});

describe('tab completion', () => {
  it('completes a unique command', () => {
    expect(complete('neo', ctx()).value).toBe('neofetch ');
  });

  it('completes paths and lists options when ambiguous', () => {
    expect(complete('cat experience/hyd', ctx()).value).toBe('cat experience/hyderabad-city-police.txt ');
    const ambiguous = complete('cd e', ctx());
    expect(ambiguous.value).toBe('cd e');
    expect(ambiguous.options).toEqual(['education/', 'experience/']);
  });

  it('cd only completes directories', () => {
    expect(complete('cd con', ctx()).options).toEqual([]);
  });
});
