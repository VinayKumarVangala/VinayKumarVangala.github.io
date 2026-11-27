import { apps, findApp } from '@/applications/registry';
import { themes, isThemeId } from '@/data/themes';
import { currentRole } from '@/data/work';
import { profile } from '@/data/profile';
import { blogPosts, findPost } from '@/applications/blog/blogData';
import { lookup, resolvePath, type FsNode } from './vfs';
import { lines, plain, text, type CommandResult, type CommandSpec, type OutputLine, type ShellContext } from './types';

const fail = (message: string): CommandResult => ({ lines: [text(message, 'error')], status: 1 });

const formatUptime = (ms: number) => {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return `${Math.max(1, Math.floor(ms / 1000))} sec`;
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
};

const sortedEntries = (node: Extract<FsNode, { kind: 'dir' }>) => Object.entries(node.children).sort(([a], [b]) => a.localeCompare(b));

const ls = (args: string[], ctx: ShellContext): CommandResult => {
  const long = args.some((a) => /^-\w*l/.test(a));
  const targets = args.filter((a) => !a.startsWith('-'));
  const out: OutputLine[] = [];
  for (const target of targets.length ? targets : ['.']) {
    const node = lookup(ctx.fs, resolvePath(ctx.cwd, target));
    if (!node) return fail(`ls: cannot access '${target}': No such file or directory`);
    if (node.kind === 'file') {
      out.push(text(target));
      continue;
    }
    if (targets.length > 1) out.push(text(`${target}:`));
    const entries = sortedEntries(node);
    if (long) {
      out.push(text(`total ${entries.length}`, 'dim'));
      for (const [name, child] of entries) {
        const isDir = child.kind === 'dir';
        const size = isDir ? 4096 : child.content.length;
        out.push([
          { text: `${isDir ? 'drwxr-xr-x' : '-rw-r--r--'}  vinay  ${String(size).padStart(5)}  `, tone: 'dim' },
          { text: name, tone: isDir ? 'dir' : 'default' },
        ]);
      }
    } else if (entries.length) {
      out.push(entries.flatMap(([name, child], i) => [
        ...(i > 0 ? [{ text: '  ' }] : []),
        { text: name, tone: child.kind === 'dir' ? ('dir' as const) : ('default' as const) },
      ]));
    }
  }
  return { lines: out };
};

const cat = (args: string[], ctx: ShellContext, stdin: OutputLine[] | null): CommandResult => {
  if (!args.length) return { lines: stdin ?? [] };
  const out: OutputLine[] = [];
  for (const target of args) {
    const node = lookup(ctx.fs, resolvePath(ctx.cwd, target));
    if (!node) return { lines: [...out, text(`cat: ${target}: No such file or directory`, 'error')], status: 1 };
    if (node.kind === 'dir') return { lines: [...out, text(`cat: ${target}: Is a directory`, 'error')], status: 1 };
    if (node.binary) {
      out.push(text(`cat: ${target}: binary file. Run \`open ${node.binary.openApp}\` to read it.`, 'dim'));
      continue;
    }
    out.push(...lines(node.content));
  }
  return { lines: out };
};

const tree = (args: string[], ctx: ShellContext): CommandResult => {
  const target = args[0] ?? '.';
  const root = lookup(ctx.fs, resolvePath(ctx.cwd, target));
  if (!root) return fail(`tree: ${target}: No such file or directory`);
  const out: OutputLine[] = [text(target === '.' ? '.' : target, 'dir')];
  let dirs = 0;
  let files = 0;
  const walk = (node: FsNode, prefix: string) => {
    if (node.kind !== 'dir') return;
    const entries = sortedEntries(node);
    entries.forEach(([name, child], i) => {
      const last = i === entries.length - 1;
      out.push([{ text: `${prefix}${last ? '└── ' : '├── '}`, tone: 'dim' }, { text: name, tone: child.kind === 'dir' ? 'dir' : 'default' }]);
      if (child.kind === 'dir') {
        dirs += 1;
        walk(child, `${prefix}${last ? '    ' : '│   '}`);
      } else files += 1;
    });
  };
  walk(root, '');
  out.push(text(''), text(`${dirs} directories, ${files} files`, 'dim'));
  return { lines: out };
};

const NEOFETCH_MARK = [
  '__      __ _  __',
  '\\ \\    / /| |/ /',
  ' \\ \\  / / | . / ',
  '  \\ \\/ /  |  <  ',
  '   \\  /   | . \\ ',
  '    \\/    |_|\\_\\',
];

const neofetch = (_args: string[], ctx: ShellContext): CommandResult => {
  const theme = themes.find((t) => t.id === ctx.env.themeId)?.label ?? ctx.env.themeId;
  const fields: Array<[string, string]> = [
    ['OS', "VK's Workspace"],
    ['Shell', 'vksh'],
    ['Theme', theme],
    ['Resolution', `${ctx.env.viewport.width}x${ctx.env.viewport.height}`],
    ['Uptime', formatUptime(ctx.env.uptimeMs)],
    ['Role', `${currentRole.role}, ${currentRole.organization}`],
  ];
  if (ctx.env.repoCount > 0) fields.push(['Repos', String(ctx.env.repoCount)]);
  const header = 'vinay@workspace';
  const right: OutputLine[] = [
    [{ text: 'vinay', tone: 'user' }, { text: '@' }, { text: 'workspace', tone: 'user' }],
    text('-'.repeat(header.length), 'dim'),
    ...fields.map(([label, value]): OutputLine => [{ text: `${label}: `, tone: 'accent' }, { text: value }]),
  ];
  const width = Math.max(...NEOFETCH_MARK.map((l) => l.length)) + 4;
  const rows = Math.max(NEOFETCH_MARK.length, right.length);
  return {
    lines: Array.from({ length: rows }, (_, i) => [
      { text: (NEOFETCH_MARK[i] ?? '').padEnd(width), tone: 'accent' as const },
      ...(right[i] ?? []),
    ]),
  };
};

const grep = (args: string[], ctx: ShellContext, stdin: OutputLine[] | null): CommandResult => {
  const ignoreCase = args.includes('-i');
  const [pattern, ...files] = args.filter((a) => a !== '-i');
  if (!pattern) return fail('usage: grep [-i] PATTERN [FILE]');
  let source = stdin ?? [];
  if (files.length) {
    const result = cat(files, ctx, null);
    if (result.status) return fail(plain(result.lines[result.lines.length - 1]).replace(/^cat:/, 'grep:'));
    source = result.lines;
  }
  const needle = ignoreCase ? pattern.toLowerCase() : pattern;
  const matches = source.filter((line) => (ignoreCase ? plain(line).toLowerCase() : plain(line)).includes(needle));
  return { lines: matches, status: matches.length ? 0 : 1 };
};

const head = (args: string[], ctx: ShellContext, stdin: OutputLine[] | null): CommandResult => {
  let count = 10;
  const rest: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '-n') count = Number(args[++i]);
    else if (/^-\d+$/.test(args[i])) count = Number(args[i].slice(1));
    else rest.push(args[i]);
  }
  if (!Number.isFinite(count) || count < 0) return fail('head: invalid number of lines');
  const source = rest.length ? cat(rest, ctx, null) : { lines: stdin ?? [] };
  if (source.status) return source;
  return { lines: source.lines.slice(0, count) };
};

const cowsay = (args: string[]): CommandResult => {
  const message = args.join(' ') || 'moo';
  const border = '-'.repeat(message.length + 2);
  return {
    lines: lines(
      [
        ` ${border}`,
        `< ${message} >`,
        ` ${border}`,
        '        \\   ^__^',
        '         \\  (oo)\\_______',
        '            (__)\\       )\\/\\',
        '                ||----w |',
        '                ||     ||',
      ].join('\n'),
    ),
  };
};

const contactLines = (): OutputLine[] => [
  [{ text: 'Email     ' }, { text: profile.email, tone: 'path', href: `mailto:${profile.email}` }],
  ...profile.socialLinks
    .filter((l) => l.icon !== 'mail')
    .map((l): OutputLine => [{ text: l.label.padEnd(10) }, { text: l.url.replace(/^https:\/\//, ''), tone: 'path', href: l.url }]),
];

export const commands: Record<string, CommandSpec> = {
  help: {
    summary: 'list commands',
    usage: 'help',
    run: () => ({
      lines: [
        text('Commands (man <command> for details):', 'dim'),
        ...Object.entries(commands)
          .filter(([, spec]) => !spec.hidden)
          .map(([name, spec]): OutputLine => [{ text: name.padEnd(10), tone: 'accent' }, { text: spec.summary }]),
        text(''),
        text('Aliases: ll (ls -l), la (ls -a), .. (cd ..). Tab completes, Up and Down walk history.', 'dim'),
      ],
    }),
  },
  ls: { summary: 'list directory contents', usage: 'ls [-l] [path ...]', run: ls },
  cd: {
    summary: 'change directory',
    usage: 'cd [path]',
    run: (args, ctx) => {
      const target = args[0] ?? '~';
      const path = resolvePath(ctx.cwd, target);
      const node = lookup(ctx.fs, path);
      if (!node) return fail(`cd: ${target}: No such file or directory`);
      if (node.kind !== 'dir') return fail(`cd: ${target}: Not a directory`);
      return { lines: [], cwd: path };
    },
  },
  pwd: { summary: 'print working directory', usage: 'pwd', run: (_a, ctx) => ({ lines: [text(ctx.cwd)] }) },
  cat: { summary: 'print file contents', usage: 'cat <file ...>', run: cat },
  tree: { summary: 'show the directory tree', usage: 'tree [path]', run: tree },
  whoami: { summary: 'print the current user', usage: 'whoami', run: () => ({ lines: [text('vinay')] }) },
  neofetch: { summary: 'system summary', usage: 'neofetch', run: neofetch },
  open: {
    summary: 'open an app window',
    usage: 'open <app>',
    run: (args) => {
      const name = args.join(' ');
      const available = apps.map((a) => a.id).join(', ');
      if (!name) return fail(`usage: open <app>. Apps: ${available}`);
      const app = findApp(name);
      if (!app) return fail(`open: ${name}: no such app. Apps: ${available}`);
      return { lines: [text(`Opening ${app.title}`, 'dim')], effects: { openApp: app.id } };
    },
  },
  theme: {
    summary: 'show or switch the theme',
    usage: 'theme [obsidian|mist|neon|classic]',
    run: (args, ctx) => {
      const name = args[0]?.toLowerCase();
      if (!name) {
        return {
          lines: themes.map((t): OutputLine => [
            { text: t.id === ctx.env.themeId ? '* ' : '  ', tone: 'accent' },
            { text: t.id, tone: t.id === ctx.env.themeId ? 'accent' : 'default' },
          ]),
        };
      }
      if (!isThemeId(name)) return fail(`theme: ${name}: unknown theme. Try: ${themes.map((t) => t.id).join(', ')}`);
      return { lines: [text(`Theme set to ${name}`, 'dim')], effects: { setTheme: name } };
    },
  },
  blog: {
    summary: 'list articles, or open one',
    usage: 'blog [open <slug>]',
    run: (args) => {
      if (args[0] === 'open') {
        const post = args[1] ? findPost(args[1]) : undefined;
        if (!post) return fail(`blog: ${args[1] ?? ''}: no such post. Run \`blog\` to list them.`);
        return { lines: [text(`Opening ${post.title}`, 'dim')], effects: { openBlogPost: post.slug } };
      }
      if (!blogPosts.length) return { lines: [text('No articles published yet.', 'dim')] };
      return {
        lines: blogPosts.map((p): OutputLine => [
          { text: `${p.date}  `, tone: 'dim' },
          { text: p.slug.padEnd(28), tone: 'accent' },
          { text: p.title },
        ]),
      };
    },
  },
  github: {
    summary: 'link to my GitHub profile',
    usage: 'github',
    run: () => {
      const url = profile.socialLinks.find((l) => l.icon === 'github')?.url ?? '';
      return { lines: [[{ text: url.replace(/^https:\/\//, ''), tone: 'path', href: url }]] };
    },
  },
  contact: { summary: 'ways to reach me', usage: 'contact', run: () => ({ lines: contactLines() }) },
  history: {
    summary: 'show command history',
    usage: 'history',
    run: (_a, ctx) => ({ lines: ctx.history.map((cmd, i) => [{ text: String(i + 1).padStart(5) + '  ', tone: 'dim' }, { text: cmd }]) }),
  },
  clear: { summary: 'clear the screen (Ctrl+L)', usage: 'clear', run: () => ({ lines: [], effects: { clear: true } }) },
  date: { summary: 'print the date and time', usage: 'date', run: (_a, ctx) => ({ lines: [text(ctx.env.now.toString())] }) },
  echo: { summary: 'print text', usage: 'echo [text ...]', run: (args) => ({ lines: [text(args.join(' '))] }) },
  uname: {
    summary: 'print system information',
    usage: 'uname [-a]',
    run: (args) => ({ lines: [text(args.includes('-a') ? 'vksh workspace 2.0.0 browser web GNU/Linux' : 'vksh')] }),
  },
  uptime: {
    summary: 'time since this page opened',
    usage: 'uptime',
    run: (_a, ctx) => ({
      lines: [text(` ${ctx.env.now.toTimeString().slice(0, 8)} up ${formatUptime(ctx.env.uptimeMs)}, 1 user`)],
    }),
  },
  man: {
    summary: 'show a command manual',
    usage: 'man <command>',
    run: (args) => {
      const name = args[0];
      if (!name) return fail('What manual page do you want?');
      const spec = commands[name];
      if (!spec || spec.hidden) return fail(`No manual entry for ${name}`);
      return {
        lines: [text('NAME', 'accent'), text(`    ${name} - ${spec.summary}`), text(''), text('SYNOPSIS', 'accent'), text(`    ${spec.usage}`)],
      };
    },
  },
  grep: { summary: 'filter lines matching a pattern', usage: 'grep [-i] <pattern> [file]', run: grep },
  head: { summary: 'first lines of input', usage: 'head [-n N] [file]', run: head },
  cowsay: { summary: 'a cow says something', usage: 'cowsay <text>', run: cowsay },
  exit: { summary: 'close the terminal', usage: 'exit', run: () => ({ lines: [], effects: { requestClose: true } }) },
  sudo: {
    summary: 'run as superuser',
    usage: 'sudo <command>',
    hidden: true,
    run: (args) =>
      args.join(' ').toLowerCase() === 'hire vinay'
        ? {
            lines: [
              text('[sudo] permission granted. Good choice.', 'accent'),
              [{ text: 'Write to ' }, { text: profile.email, tone: 'path', href: `mailto:${profile.email}?subject=Opportunity` }],
            ],
          }
        : fail('vinay is not in the sudoers file. This incident will be reported.'),
  },
  rm: {
    summary: 'remove files',
    usage: 'rm <file>',
    hidden: true,
    run: (args) =>
      args.includes('/') && args.some((a) => /^-\w*r/.test(a))
        ? fail("rm: it is dangerous to operate recursively on '/'. Nice try.")
        : fail(`rm: cannot remove '${args.filter((a) => !a.startsWith('-'))[0] ?? ''}': Read-only file system`),
  },
};

export const ALIASES: Record<string, string> = { ll: 'ls -l', la: 'ls -a', '..': 'cd ..' };

