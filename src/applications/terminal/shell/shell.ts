import { ALIASES, commands } from './commands';
import { displayPath, lookup, resolvePath } from './vfs';
import { text, type CommandResult, type OutputLine, type ShellContext, type ShellEffects } from './types';

/** The prompt, e.g. 'vinay@workspace:~/projects$'. */
export const promptText = (cwd: string) => `vinay@workspace:${displayPath(cwd)}$`;

/** Splits a command line into pipeline stages of tokens, honouring single and double quotes. */
export const parse = (input: string): string[][] => {
  const stages: string[][] = [[]];
  let token = '';
  let quote: '"' | "'" | null = null;
  let hasToken = false;
  const push = () => {
    if (hasToken) stages[stages.length - 1].push(token);
    token = '';
    hasToken = false;
  };
  for (const ch of input) {
    if (quote) {
      if (ch === quote) quote = null;
      else token += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      hasToken = true;
    } else if (/\s/.test(ch)) push();
    else if (ch === '|') {
      push();
      stages.push([]);
    } else {
      token += ch;
      hasToken = true;
    }
  }
  push();
  return stages.filter((s) => s.length);
};

/** Replaces `!!` with the previous command, as bash does. Returns null when there is no history. */
export const expandHistory = (input: string, history: string[]): string | null => {
  if (!input.includes('!!')) return input;
  const previous = history[history.length - 1];
  return previous === undefined ? null : input.split('!!').join(previous);
};

const applyAlias = (tokens: string[]) => {
  const alias = ALIASES[tokens[0]];
  return alias ? [...alias.split(' '), ...tokens.slice(1)] : tokens;
};

export interface ExecuteResult {
  lines: OutputLine[];
  cwd: string;
  effects: ShellEffects;
  /** The command after `!!` expansion, which is what history records. */
  expanded: string;
}

export const execute = (input: string, ctx: ShellContext): ExecuteResult => {
  const trimmed = input.trim();
  const expanded = expandHistory(trimmed, ctx.history);
  if (expanded === null) return { lines: [text('bash: !!: event not found', 'error')], cwd: ctx.cwd, effects: {}, expanded: trimmed };

  const echo: OutputLine[] = expanded !== trimmed ? [text(expanded, 'dim')] : [];
  let cwd = ctx.cwd;
  let effects: ShellEffects = {};
  let stdin: OutputLine[] | null = null;
  let result: CommandResult = { lines: [] };

  for (const stage of parse(expanded)) {
    const [name, ...args] = applyAlias(stage);
    const spec = commands[name];
    if (!spec) {
      result = { lines: [text(`bash: ${name}: command not found`, 'error')], status: 127 };
    } else {
      result = spec.run(args, { ...ctx, cwd }, stdin);
      cwd = result.cwd ?? cwd;
      effects = { ...effects, ...result.effects };
    }
    stdin = result.lines;
  }
  return { lines: [...echo, ...result.lines], cwd, effects, expanded };
};

export interface Completion {
  /** The input after completing as far as the candidates agree. */
  value: string;
  /** All candidates, for listing on a second Tab. */
  options: string[];
}

const commonPrefix = (values: string[]) =>
  values.reduce((prefix, value) => {
    let i = 0;
    while (i < prefix.length && prefix[i] === value[i]) i++;
    return prefix.slice(0, i);
  });

export const complete = (input: string, ctx: Pick<ShellContext, 'fs' | 'cwd'>): Completion => {
  const tokenStart = Math.max(input.lastIndexOf(' '), input.lastIndexOf('|')) + 1;
  const head = input.slice(0, tokenStart);
  const partial = input.slice(tokenStart);
  const isCommandPosition = head.trim() === '' || /\|\s*$/.test(head);

  let candidates: string[];
  if (isCommandPosition) {
    candidates = [...Object.keys(commands).filter((c) => !commands[c].hidden), ...Object.keys(ALIASES)]
      .filter((c) => c.startsWith(partial))
      .sort();
    if (candidates.length === 1) return { value: `${head}${candidates[0]} `, options: candidates };
  } else {
    const slash = partial.lastIndexOf('/');
    const dirPart = slash === -1 ? '' : partial.slice(0, slash + 1);
    const namePart = partial.slice(slash + 1);
    const dir = lookup(ctx.fs, resolvePath(ctx.cwd, dirPart || '.'));
    if (!dir || dir.kind !== 'dir') return { value: input, options: [] };
    const onlyDirs = /^\s*cd\s/.test(head);
    candidates = Object.entries(dir.children)
      .filter(([name, node]) => name.startsWith(namePart) && (!onlyDirs || node.kind === 'dir'))
      .map(([name, node]) => `${dirPart}${name}${node.kind === 'dir' ? '/' : ''}`)
      .sort();
    if (candidates.length === 1) {
      const only = candidates[0];
      return { value: `${head}${only}${only.endsWith('/') ? '' : ' '}`, options: candidates };
    }
  }
  if (!candidates.length) return { value: input, options: [] };
  return { value: `${head}${commonPrefix(candidates)}`, options: candidates.map((c) => c.split('/').filter(Boolean).pop() + (c.endsWith('/') ? '/' : '')) };
};
