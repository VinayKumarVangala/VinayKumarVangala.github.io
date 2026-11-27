import React from 'react';
import { experience } from '@/data/experience';
import { Card, Badge } from '@/components/shared';

type EngagementColor = Record<string, string>;
const engagementColors: EngagementColor = {
  Employment: 'bg-accent text-[#101312]',
  Internship: 'bg-surface-raised border border-border text-primary-text',
  Volunteering: 'bg-success/10 border border-success text-success',
  Leadership: 'bg-warning/10 border border-warning text-warning',
  Community: 'bg-accent/20 border border-accent text-accent',
};

export const ExperienceApp = () => {
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  return (
    <div className="h-full overflow-y-auto p-6 gap-4">
      <div className="flex flex-col gap-6">
        {experience.map((entry) => {
          const isCurrent = entry.current;
          const dateRange = isCurrent
            ? `${entry.startDate} – Present`
            : `${entry.startDate} – ${entry.endDate}`;
          const expanded = expandedId === entry.id;
          return (
            <Card
              key={entry.id}
              raised
              padded
              className="cursor-pointer group hover:bg-surface-raised transition-colors border-b-0 mb-0"
              onClick={() => setExpandedId(expanded ? null : entry.id)}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary-text">{entry.role}</span>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${engagementColors[entry.type]}`}
                    >
                      {entry.type}
                    </span>
                  </div>
                  <div className="font-medium text-accent">{entry.organization}</div>
                  <div className="text-xs text-muted-text mt-0.5">{dateRange}</div>
                </div>
                <span className="text-accent">{expanded ? '▲' : '▼'}</span>
              </div>
              {expanded && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-secondary-text leading-relaxed mb-3">
                    {entry.description}
                  </p>
                  {entry.responsibilities.length > 0 && (
                    <>
                      <h4 className="text-xs font-semibold text-primary-text mb-1">
                        Responsibilities
                      </h4>
                      <ul className="list-disc list-inside text-secondary-text text-sm mb-3 space-y-1">
                        {entry.responsibilities.map((r: string) => (
                          <li key={r}>{r}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  {entry.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {entry.technologies.map((t: string) => (
                        <Badge key={t} variant="muted">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>
      <div className="text-[11px] text-muted-text mt-4 text-center">
        Engagement types distinguish Employment, Internship, Volunteering, Leadership, and
        Community contributions. All data sourced from the owner's resume.
      </div>
    </div>
  );
};
