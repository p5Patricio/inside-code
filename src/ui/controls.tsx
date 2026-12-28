import { useId, type ReactNode } from 'react';

export interface Option<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

interface ChoicesProps<T extends string> {
  legend: string;
  showLegend?: boolean;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  layout?: 'row' | 'stack';
}

/** Outlined options over native radios: arrow keys and screen readers work for free. */
export function Choices<T extends string>({ legend, showLegend = false, options, value, onChange, layout = 'row' }: ChoicesProps<T>) {
  const name = useId();
  return (
    <fieldset className={`choices choices--${layout}`}>
      <legend className={showLegend ? 'choices__legend' : 'visually-hidden'}>{legend}</legend>
      <div className="choices__items">
        {options.map((option) => (
          <label key={option.value} className="choice">
            <input type="radio" name={name} value={option.value} checked={option.value === value} onChange={() => onChange(option.value)} />
            <span className="choice__face">
              <span className="choice__label">{option.label}</span>
              {option.hint && <span className="choice__hint">{option.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface TogglesProps<T extends string> {
  legend: string;
  showLegend?: boolean;
  options: (Option<T> & { disabled?: boolean })[];
  values: T[];
  onToggle: (value: T) => void;
}

export function Toggles<T extends string>({ legend, showLegend = false, options, values, onToggle }: TogglesProps<T>) {
  return (
    <fieldset className="choices choices--row">
      <legend className={showLegend ? 'choices__legend' : 'visually-hidden'}>{legend}</legend>
      <div className="choices__items">
        {options.map((option) => (
          <label key={option.value} className="choice">
            <input type="checkbox" checked={values.includes(option.value)} disabled={option.disabled} onChange={() => onToggle(option.value)} />
            <span className="choice__face">
              <span className="choice__label">{option.label}</span>
              {option.hint && <span className="choice__hint">{option.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface ButtonProps {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  /** Points forward: the action moves on to something new. */
  arrow?: boolean;
}

/** Main action of a lesson. */
export const Button = ({ children, arrow, ...rest }: ButtonProps) => (
  <button type="button" className="button button--primary" {...rest}>
    {children}
    {arrow && <Arrow />}
  </button>
);

export const SecondaryButton = ({ children, arrow, ...rest }: ButtonProps) => (
  <button type="button" className="button button--secondary" {...rest}>
    {children}
    {arrow && <Arrow />}
  </button>
);

const Arrow = () => (
  <svg className="button__arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
