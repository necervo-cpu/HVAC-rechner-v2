import { useId, useRef } from 'react';
import { parseDecimalInput, sanitizeDecimalText } from '../lib/numberFormat';

export interface NumberInputProps {
  id?: string;
  label: string;
  value: string;
  onChange: (rawValue: string, parsedValue: number | null) => void;
  unit: string;
  placeholder?: string;
  error?: string | null;
  allowNegative?: boolean;
  onReset?: () => void;
  disabled?: boolean;
  step?: number;
  min?: number;
  max?: number;
}

export function NumberInput({
  id,
  label,
  value,
  onChange,
  unit,
  placeholder = '0',
  error = null,
  allowNegative = false,
  onReset,
  disabled = false,
  step,
  min,
  max,
}: NumberInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hasValue = value.trim().length > 0;
  const justFocusedRef = useRef(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = sanitizeDecimalText(e.target.value, allowNegative);
    onChange(sanitized, parseDecimalInput(sanitized));
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    justFocusedRef.current = true;
    requestAnimationFrame(() => {
      el.setSelectionRange(0, el.value.length);
    });
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLInputElement>) => {
    if (justFocusedRef.current) {
      e.preventDefault();
      justFocusedRef.current = false;
    }
  };

  const handleReset = () => {
    if (onReset) {
      onReset();
    } else {
      onChange('', null);
    }
  };

  const handleStep = (direction: -1 | 1) => {
    if (disabled || step === undefined) return;
    const effectiveMin = min !== undefined ? min : !allowNegative ? 0 : undefined;
    const current = parseDecimalInput(value) ?? (effectiveMin !== undefined ? effectiveMin : 0);
    let next = current + direction * step;
    if (effectiveMin !== undefined && next < effectiveMin) next = effectiveMin;
    if (max !== undefined && next > max) next = max;
    const decimals = String(step).includes('.') ? String(step).split('.')[1].length : 0;
    const str = next.toFixed(decimals);
    onChange(str, next);
  };

  return (
    <div className="ag-input-group">
      <label htmlFor={inputId}>{label}</label>
      <div className={`ag-input-wrapper${error ? ' has-error' : ''}`}>
        {step !== undefined ? (
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={disabled}
            aria-label={`${label} um ${step} verringern`}
            className="ag-stepper-btn ag-stepper-btn--minus"
          >
            −
          </button>
        ) : (
          hasValue &&
          !disabled && (
            <button
              type="button"
              onClick={handleReset}
              aria-label={`${label} zurücksetzen`}
              className="touch-spring relative z-10 flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              <span className="material-symbols-rounded text-[20px]">close</span>
            </button>
          )
        )}
        <input
          id={inputId}
          type="text"
          inputMode={allowNegative ? 'text' : 'decimal'}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onMouseUp={handleMouseUp}
          onBlur={() => {
            justFocusedRef.current = false;
          }}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
        />
        {step !== undefined && (
          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={disabled}
            aria-label={`${label} um ${step} erhöhen`}
            className="ag-stepper-btn ag-stepper-btn--plus"
          >
            +
          </button>
        )}
        <span className="ag-unit-tag" aria-hidden="true">
          {unit}
        </span>
      </div>
      {error && (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="text-[13px] font-medium text-[var(--system-red)]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
