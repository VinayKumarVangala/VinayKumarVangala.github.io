export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}

export const EmptyState = ({ title, description, icon }: EmptyStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      {icon && (
        <div className="mb-4 opacity-50">{icon}</div>
      )}
      <h3 className="text-lg font-medium text-primary-text">{title}</h3>
      {description && (
        <p className="mt-2 text-sm text-secondary-text">{description}</p>
      )}
    </div>
  );
};
