import React from 'react';
import { NumericInput } from './NumericInput';
import { Minus, Plus } from 'lucide-react';

interface Props {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  step?: number;
  label: string;
  disabled?: boolean;
  className?: string;
}

/** Touch-friendly integer control; keyboard editing remains available. */
export function NumericStepper({ value, onChange, min = 0, max, step = 1, label, disabled, className = '' }: Props) {
  const clamp = (n: number) => Math.max(min, Math.min(max, Math.round(n)));
  const change = (delta: number) => onChange(clamp(value + delta));
  const control = 'size-11 shrink-0 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer active:scale-95';
  return <div className={`flex items-center gap-1 min-w-0 ${className}`}>
    <button type="button" className={control} aria-label={`Diminuir ${label}`} disabled={disabled || value <= min} onClick={() => change(-step)}><Minus size={16}/></button>
    <NumericInput aria-label={label} min={min} max={max} allowNegative={min < 0} fallbackValue={value} disabled={disabled}
      value={value} onChange={onChange} className="w-12 min-w-0 h-11 px-0.5 text-center font-mono font-semibold text-sm"
      onKeyDown={e => {if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur();}}}/>
    <button type="button" className={control} aria-label={`Aumentar ${label}`} disabled={disabled || value >= max} onClick={() => change(step)}><Plus size={16}/></button>
  </div>;
}
