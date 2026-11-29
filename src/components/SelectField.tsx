import { useId } from 'react';

export interface SelectFieldProps<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** Dropdown für Auswahlen mit mehr als drei Optionen (z. B. Kabeltyp, Nennweite). */
export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: SelectFieldProps<T>) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[13px] font-semibold text-[var(--text-secondary)]">
        {label}
      </label>
      <div className="ag-select-wrap">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          className="ag-select-input"
        >
          {options.map((o) => (
            <option
              key={o.value}
              value={o.value}
              className="bg-[var(--bg-elevated)] text-[var(--text-primary)]"
            >
              {o.label}
            </option>
          ))}
        </select>
        <span
          className="material-symbols-rounded pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[20px] text-[var(--text-secondary)]"
          aria-hidden="true"
        >
          unfold_more
        </span>
      </div>
    </div>
  );
}
