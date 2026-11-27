import { useId } from 'react';

export interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  /** How the current value reads next to the label, e.g. '8 px'. */
  format?: (value: number) => string;
  description?: string;
}

/** Range input styled with theme tokens (see .slider in globals.css); keyboard and screen reader support are native. */
export const Slider = ({ label, value, min, max, step = 1, onChange, format = String, description }: SliderProps) => {
  const id = useId();
  const percent = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm text-primary-text">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-xs tabular-nums text-secondary-text">
          {format(value)}
        </output>
      </div>
      {description && <p className="-mt-1 text-[13px] text-muted-text">{description}</p>}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="slider"
        style={{ '--slider-fill': `${percent}%` } as React.CSSProperties}
      />
    </div>
  );
};
