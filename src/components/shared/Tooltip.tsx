import React from 'react';

export interface TooltipProps {
  text: string;
  children: React.ReactElement;
}

export const Tooltip = ({ text, children }: TooltipProps) => {
  return (
    <span
      role="tooltip"
      aria-label={text}
      className="relative inline-block"
      {...(children as any).props}
    >
      {React.cloneElement(children as React.ReactElement, {
        'aria-label': text,
        'data-tooltip': text,
      })}
    </span>
  );
};
