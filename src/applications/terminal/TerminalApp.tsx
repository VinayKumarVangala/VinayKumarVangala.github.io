import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import githubProfile from '@/generated/github-profile.json';
import { TextType } from '@/components/effects/TextType';
import { useThemeStore } from '@/stores/themeStore';
import { useSettingsStore, type TerminalCursor } from '@/stores/settingsStore';
import { useWindowStore } from '@/stores/windowStore';
import { useBlogRoute } from '@/applications/blog/blogData';
import { openApp, windowIdFor } from '@/lib/openApp';
import { useNow } from '@/lib/useNow';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { cn } from '@/lib/utils';
import { complete, execute, promptText } from './shell/shell';
import { HOME, createFileSystem, displayPath } from './shell/vfs';
import { text, type OutputLine, type Tone } from './shell/types';
import { useHistory } from './useHistory';

const CURSOR_CLASS: Record<TerminalCursor, string> = {
  block: 'terminal-cursor terminal-cursor--block bg-[var(--terminal-fg)] text-[var(--terminal-bg)]',
  bar: 'terminal-cursor terminal-cursor--bar shadow-[inset_2px_0_0_var(--terminal-fg)]',
  underline: 'terminal-cursor terminal-cursor--underline shadow-[inset_0_-2px_0_var(--terminal-fg)]',
};

const MOTD = "Welcome to VK's Workspace. Type help to look around, or neofetch for a summary.";
const MAX_ENTRIES = 500;

const TONE_CLASS: Record<Tone, string> = {
  default: '',
  dim: 'text-[var(--terminal-dim)]',
  error: 'text-[var(--terminal-error)]',
  dir: 'font-semibold text-[var(--terminal-path)]',
  user: 'font-semibold text-[var(--terminal-user)]',
  path: 'text-[var(--terminal-path)]',
  accent: 'text-[var(--terminal-user)]',
};

interface Entry {
  id: number;
  line: OutputLine;
}

const promptSegments = (cwd: string, command: string): OutputLine => [
  { text: 'vinay@workspace', tone: 'user' },
  { text: ':' },
  { text: displayPath(cwd), tone: 'path' },
  { text: '$ ' },
  { text: command },
];

const formatSessionUptime = (ms: number) => {
  const minutes = Math.floor(ms / 60_000);
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
};

export const TerminalApp = () => {
  const fs = useMemo(createFileSystem, []);
  const [cwd, setCwd] = useState(HOME);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState('');
  const [caret, setCaret] = useState(0);
  const [motdDone, setMotdDone] = useState(false);
  const [confirmingExit, setConfirmingExit] = useState(false);
  const lastTab = useRef<string | null>(null);
  const nextId = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const history = useHistory();
  const reducedMotion = useReducedMotion();
  const themeId = useThemeStore((s) => s.themeId);
  const setTheme = useThemeStore((s) => s.setTheme);
  const fontSize = useSettingsStore((s) => s.settings.terminalFontSize);
  const cursorStyle = useSettingsStore((s) => s.settings.terminalCursor);
  useNow(30_000);

  const append = useCallback((lines: OutputLine[]) => {
    setEntries((prev) => [...prev, ...lines.map((line) => ({ id: nextId.current++, line }))].slice(-MAX_ENTRIES));
  }, []);

  const closeTerminal = () => useWindowStore.getState().closeWindow(windowIdFor('terminal'));

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [entries, input, motdDone]);

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const pendingCaret = useRef<number | null>(null);

  // Applied in the same commit as the new value, so a fast next keystroke lands after it.
  useLayoutEffect(() => {
    if (pendingCaret.current === null) return;
    inputRef.current?.setSelectionRange(pendingCaret.current, pendingCaret.current);
    pendingCaret.current = null;
  });

  const setInputAndCaret = (value: string, position = value.length) => {
    pendingCaret.current = position;
    setInput(value);
    setCaret(position);
  };

  const submit = () => {
    const command = input;
    const prompt = promptSegments(cwd, command);
    setInputAndCaret('');
    lastTab.current = null;
    if (!command.trim()) {
      append([prompt]);
      return;
    }
    const result = execute(command, {
      fs,
      cwd,
      history: history.entries,
      env: {
        themeId,
        uptimeMs: performance.now(),
        viewport: { width: window.innerWidth, height: window.innerHeight },
        repoCount: githubProfile.public_repos ?? 0,
        now: new Date(),
      },
    });
    history.push(result.expanded);
    if (result.effects.clear) setEntries([]);
    else append([prompt, ...result.lines]);
    setCwd(result.cwd);
    if (result.effects.setTheme) setTheme(result.effects.setTheme);
    if (result.effects.openApp) openApp(result.effects.openApp);
    if (result.effects.openBlogPost) {
      useBlogRoute.getState().setSlug(result.effects.openBlogPost);
      openApp('blog', `#/blog/${result.effects.openBlogPost}`);
    }
    if (result.effects.requestClose) closeTerminal();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!motdDone) setMotdDone(true);

    if (confirmingExit) {
      e.preventDefault();
      setConfirmingExit(false);
      if (e.key.toLowerCase() === 'y') closeTerminal();
      else append([text('Cancelled.', 'dim')]);
      return;
    }

    if (e.ctrlKey && !e.altKey && !e.metaKey) {
      const key = e.key.toLowerCase();
      if (key === 'l') {
        e.preventDefault();
        setEntries([]);
        return;
      }
      if (key === 'c' && !window.getSelection()?.toString()) {
        e.preventDefault();
        append([[...promptSegments(cwd, input), { text: '^C', tone: 'dim' }]]);
        setInputAndCaret('');
        history.resetCursor();
        return;
      }
      if (key === 'd') {
        e.preventDefault();
        if (input) return;
        append([text('Close the terminal? Press y to confirm, any other key to cancel.', 'dim')]);
        setConfirmingExit(true);
        return;
      }
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = history.step(e.key === 'ArrowUp' ? -1 : 1, input);
      if (next !== null) setInputAndCaret(next);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const result = complete(input, { fs, cwd });
      if (result.value !== input) {
        setInputAndCaret(result.value);
        lastTab.current = null;
      } else if (result.options.length > 1) {
        if (lastTab.current === input) append([promptSegments(cwd, input), [{ text: result.options.join('  ') }]]);
        lastTab.current = input;
      }
    }
  };

  const focusInput = () => {
    if (window.getSelection()?.toString()) return;
    inputRef.current?.focus({ preventScroll: true });
  };

  const cursorChar = input[caret] ?? ' ';

  return (
    <div className="flex h-full flex-col font-mono leading-[1.5] text-[var(--terminal-fg)]" style={{ fontSize }}>
      <div className="flex h-8 shrink-0 items-end gap-1 border-b border-[var(--terminal-border)] bg-[var(--terminal-tab)] px-2">
        <span className="flex h-7 items-center rounded-t-md border border-b-0 border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-3 text-xs text-[var(--terminal-fg)]">
          vinay@workspace: {displayPath(cwd)}
        </span>
      </div>

      <div
        role="log"
        aria-label="Terminal output"
        aria-live="polite"
        onMouseUp={focusInput}
        className="min-h-0 flex-1 cursor-text overflow-y-auto p-4"
      >
        <p className="whitespace-pre-wrap break-words">
          <TextType text={MOTD} skip={motdDone || reducedMotion} onDone={() => setMotdDone(true)} />
        </p>
        {entries.map((entry) => (
          <p key={entry.id} className="min-h-[1.5em] whitespace-pre-wrap break-words">
            {entry.line.map((segment, i) =>
              segment.href ? (
                <a
                  key={i}
                  href={segment.href}
                  {...(segment.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                  className={cn(TONE_CLASS[segment.tone ?? 'default'], 'underline decoration-[var(--terminal-dim)] underline-offset-2 hover:decoration-current')}
                >
                  {segment.text}
                </a>
              ) : (
                <span key={i} className={TONE_CLASS[segment.tone ?? 'default']}>
                  {segment.text}
                </span>
              ),
            )}
          </p>
        ))}

          <label className={cn('relative block whitespace-pre-wrap break-all', !motdDone && 'opacity-0')} data-testid="terminal-prompt">
            <span className="sr-only">Command</span>
            <span aria-hidden="true">
              <span className={TONE_CLASS.user}>vinay@workspace</span>:<span className={TONE_CLASS.path}>{displayPath(cwd)}</span>$
            </span>{' '}
            <span aria-hidden="true">
              {input.slice(0, caret)}
              <span className={cn(CURSOR_CLASS[cursorStyle], reducedMotion && 'animate-none')}>
                {cursorChar}
              </span>
              {input.slice(caret + 1)}
            </span>
            <input
              ref={inputRef}
              value={input}
              aria-label={`Command input. Prompt ${promptText(cwd)}`}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              onChange={(e) => {
                setInput(e.target.value);
                setCaret(e.target.selectionStart ?? e.target.value.length);
                history.resetCursor();
              }}
              onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? input.length)}
              onKeyDown={onKeyDown}
              className="absolute inset-0 h-full w-full cursor-text opacity-0"
            />
          </label>
        <div ref={bottomRef} />
      </div>

      <div className="flex h-6 shrink-0 items-center justify-between gap-4 border-t border-[var(--terminal-border)] bg-[var(--terminal-tab)] px-3 text-[11px] text-[var(--terminal-dim)]">
        <span className="truncate">{displayPath(cwd)}</span>
        <span className="flex gap-4 tabular-nums">
          <span>theme {themeId}</span>
          <span>up {formatSessionUptime(performance.now())}</span>
        </span>
      </div>
    </div>
  );
};
