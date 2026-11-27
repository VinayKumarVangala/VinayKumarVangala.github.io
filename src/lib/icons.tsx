import {
  Binary,
  Briefcase,
  FileText,
  FolderKanban,
  GitBranch,
  Home,
  Layers,
  Mail,
  Settings,
  SquareTerminal,
  User,
} from 'lucide-react';

export const appIcons: Record<string, React.ElementType> = {
  home: Home,
  about: User,
  experience: Briefcase,
  projects: FolderKanban,
  dsa: Binary,
  stack: Layers,
  'open-source': GitBranch,
  terminal: SquareTerminal,
  resume: FileText,
  contact: Mail,
  settings: Settings,
};

export const iconFor = (icon: string): React.ElementType => {
  return (appIcons as Record<string, React.ElementType>)[icon] || User;
};

export const AppIcon = ({ icon, className }: { icon: string; className?: string }) => {
  const Icon = iconFor(icon);
  return <Icon className={className} />;
};
