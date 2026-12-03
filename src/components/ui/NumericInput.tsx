import React, { useEffect, useState } from 'react';

interface NumericInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value: number | string | undefined | null;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  allowNegative?: boolean;
  allowDecimal?: boolean;
  fallbackValue?: number;
}

export const NumericInput: React.FC<NumericInputProps> = ({
  value,
  onChange,
  min,
  max,
  allowNegative = false,
  allowDecimal = false,
  fallbackValue,
  onFocus,
  onBlur,
  onKeyDown,
  ...rest
}) => {
  const effectiveAllowNegative = allowNegative || (typeof min === 'number' && min < 0);
  const formatExternal = (val: number | string | undefined | null) => {
    if (val === undefined || val === null || val === '') return '';
    return String(val);
  };

  const [draft, setDraft] = useState<string>(() => formatExternal(value));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setDraft(formatExternal(value));
    }
  }, [value, isFocused]);

  const clampValue = (n: number): number => {
    let result = n;
    if (typeof min === 'number' && result < min) result = min;
    if (typeof max === 'number' && result > max) result = max;
    return result;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(',', '.');

    if (raw === '') {
      setDraft('');
      return;
    }

    const pattern = effectiveAllowNegative
      ? allowDecimal
        ? /^-?\d*\.?\d*$/
        : /^-?\d*$/
      : allowDecimal
      ? /^\d*\.?\d*$/
      : /^\d*$/;

    if (!pattern.test(raw)) return;

    setDraft(raw);

    if (raw === '-' || raw === '.' || raw === '-.') return;

    const parsed = allowDecimal ? parseFloat(raw) : parseInt(raw, 10);
    if (Number.isFinite(parsed)) {
      const clamped = clampValue(parsed);
      onChange(clamped);
    }
  };

  const commitDraft = () => {
    if (draft === '' || draft === '-' || draft === '.' || draft === '-.') {
      const fallback = clampValue(fallbackValue !== undefined ? fallbackValue : min !== undefined ? Math.max(0, min) : 0);
      setDraft(String(fallback));
      onChange(fallback);
      return;
    }
    const parsed = allowDecimal ? parseFloat(draft) : parseInt(draft, 10);
    if (!Number.isFinite(parsed)) {
      const fallback = clampValue(fallbackValue !== undefined ? fallbackValue : min !== undefined ? Math.max(0, min) : 0);
      setDraft(String(fallback));
      onChange(fallback);
      return;
    }
    const clamped = clampValue(parsed);
    setDraft(String(clamped));
    onChange(clamped);
  };

  return (
    <input
      {...rest}
      className={`cosmic-field ${rest.className || ''}`}
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      value={draft}
      onChange={handleChange}
      onFocus={(e) => {
        setIsFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setIsFocused(false);
        commitDraft();
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          commitDraft();
        }
        onKeyDown?.(e);
      }}
    />
  );
};
