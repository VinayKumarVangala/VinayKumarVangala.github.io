export interface DockItemProps {
  app: { id: string; title: string; icon: string };
  isActive: boolean;
  isMinimized: boolean;
  onClick: () => void;
}

export const DockItem = ({ app, isActive, isMinimized, onClick }: DockItemProps) => {
  return (
    <button
      onClick={onClick}
      aria-label={app.title}
      title={app.title}
      className={`
        relative flex flex-col items-center justify-center w-10 h-10 rounded-xl
        transition-all duration-200 hover:scale-110 hover:z-10
        focus:outline-none focus:ring-2 focus:ring-accent
        ${isActive ? 'ring-2 ring-accent bg-surface-raised scale-110' : 'hover:bg-surface-raised'}
        ${isMinimized ? 'opacity-50 grayscale' : ''}
      `}
    >
      <span className="text-xl">{app.icon}</span>
      {isMinimized && (
        <span className="absolute -top-2 -right-2 w-2 h-2 rounded-full bg-error border-2 border-surface-bg" />
      )}
      <span className="absolute -bottom-8 text-[10px] text-muted-text whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
        {app.title}
      </span>
    </button>
  );
};
