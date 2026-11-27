import { useState, useRef, useEffect, useCallback } from 'react';

type CommandHandler = () => string;

const commands: Record<string, string | CommandHandler> = {
  help: 'Available commands: whoami, about, skills, experience, projects, github, resume, contact, clear, date, neofetch, help',
  whoami: 'vinaykumarvangala — Backend / Systems Engineering student',
  about: 'Building systems, exploring infrastructure, and contributing to open technology.',
  skills: 'Java, Python, Node.js, Express, Flask, FastAPI, AWS, GCP, Linux, Docker, AI/ML, Cybersecurity',
  experience: 'Hyderabad City Police IT Cell, Medapati Technologies, Swecha Telangana, VISWAM.ai, SV Global Services',
  projects: 'Facial Attendance, Remote Desktop Controller, Corpus Collection Engine, Jeevan Setu, setLedger, Scout.io, Gatekeeper',
  github: 'https://github.com/VinayKumarVangala',
  resume: 'Open the Resume app to read or download it.',
  contact: 'vinaykumarvangala05@gmail.com',
  date: (): string => new Date().toLocaleString(),
  neofetch: (): string => `           ./-.           vinaykumarvangala
          :ooooo:          ----------------
         :ooooooooo:        OS: Linux (Workspace)
        :ooooooooooo:       Shell: bash
       :ooooooooooooo:      Theme: Obsidian
      :oooooooooooooo:      Accent: Signal Green (#A6F28B)
     :oooooooooooooooo:      Host: VK's Workspace
    :ooooooooooooooooo:
   :oooooooooooooooooo:`,
};

const history: string[] = [];
let historyIndex = -1;

export const TerminalApp = () => {
  const [lines, setLines] = useState<string[]>([
    "Welcome to VK's Workspace terminal.",
    'Type "help" for available commands. Tab autocomplete is supported.',
    '',
  ]);
  const [input, setInput] = useState('');
  const autoScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    autoScrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const addLine = useCallback((text: string, className = '') => {
    setLines((prev) => [...prev, `<span class="${className}">${text}</span>`]);
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const cmd = input.trim();
    if (!cmd) return;
    addLine(`> ${cmd}`, 'text-accent');
    history.push(cmd);
    historyIndex = history.length;

    const parts = cmd.split(/\s+/);
    const name = parts[0].toLowerCase();
    const handler = commands[name];

    if (!handler) {
      addLine(`Unknown command: ${cmd}. Type "help" for available commands.`, 'text-error');
    } else {
      const output = typeof handler === 'function' ? (handler as CommandHandler)() : handler;
      output.split('\n').forEach((line) => addLine(line, 'text-secondary-text'));
    }

    setInput('');
  }, [input, addLine]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e as unknown as React.FormEvent);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex > 0) historyIndex--;
      setInput(history[historyIndex] || '');
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex < history.length - 1) historyIndex++;
      setInput(history[historyIndex] || '');
      return;
    }
    if (e.key === 'l' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      setLines(['Terminal cleared.', '']);
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const matches = Object.keys(commands).filter((c) => c.startsWith(input.toLowerCase()));
      if (matches.length === 1) setInput(matches[0]);
    }
  }, [input, handleSubmit]);

  return (
    <div className="h-full flex flex-col overflow-hidden font-mono">
      <div className="border-b border-border bg-surface-elevated px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-text">
          <span className="w-3 h-3 rounded-full bg-error" />
          <span className="w-3 h-3 rounded-full bg-warning" />
          <span className="w-3 h-3 rounded-full bg-success" />
          <span className="ml-2">vk-workspace-terminal</span>
        </div>
        <div className="text-xs text-muted-text">Ctrl+L to clear · Tab to autocomplete</div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 font-mono text-sm text-primary-text">
        {lines.map((line: string, i: number) => (
          <div key={i} dangerouslySetInnerHTML={{ __html: line }} />
        ))}
        <div ref={autoScrollRef} />
      </div>
      <div className="border-t border-border bg-surface p-2 flex items-center gap-2">
        <span className="whitespace-pre"><span className="text-accent">vinay@workspace</span>:~$</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent text-primary-text outline-none"
          autoFocus
        />
      </div>
    </div>
  );
};
