export interface QuickChip<T extends string | number> {
  value: T;
  label: string;
}

export interface QuickChipsProps<T extends string | number> {
  title: string;
  chips: readonly QuickChip<T>[];
  /** Aktuell gewählter Wert (hebt den passenden Chip hervor) */
  current: T | null;
  onSelect: (value: T) => void;
}

/** Einzeilig scrollbare Schnellwahl mit Überschrift. */
export function QuickChips<T extends string | number>({
  title,
  chips,
  current,
  onSelect,
}: QuickChipsProps<T>) {
  return (
    <div className="pt-0.5">
      <span className="mb-1.5 block text-[12px] font-semibold text-[var(--text-secondary)]">
        {title}
      </span>
      <div className="tab-strip">
        {chips.map((chip) => {
          const active = current === chip.value;
          return (
            <button
              key={String(chip.value)}
              type="button"
              onClick={() => onSelect(chip.value)}
              aria-pressed={active}
              className={`tab-pill touch-spring tabular-nums ${active ? 'active' : ''}`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
