export interface CompareItem {
  label: string;
  value: number;
  /** Anzeige rechts, z. B. „6,26 t“ */
  display: string;
  /** Eigene Farbe, sonst Akzent (erster Balken) bzw. Neutral (zweiter) */
  color?: string;
}

export interface CompareBarProps {
  /** Zwei (Standard) oder mehr Einträge, der größte füllt die Breite */
  items: readonly CompareItem[];
  ariaLabel: string;
  className?: string;
}

/** Horizontale Balken im Größenvergleich (der größte füllt die Breite). */
export function CompareBar({ items, ariaLabel, className = '' }: CompareBarProps) {
  const max = Math.max(...items.map((i) => (Number.isFinite(i.value) ? Math.abs(i.value) : 0)), 0);
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`space-y-3 rounded-[var(--radius-card)] border border-[var(--border-separator)] bg-[var(--bg-elevated)] px-4 py-3 ${className}`}
    >
      {items.map((item, idx) => {
        const pct =
          max > 0 && Number.isFinite(item.value)
            ? Math.min(100, Math.max(0, (Math.abs(item.value) / max) * 100))
            : 0;
        const color = item.color ?? (idx === 0 ? 'var(--accent)' : 'var(--text-tertiary)');
        return (
          <div key={`${item.label}-${idx}`}>
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate text-[13px] text-[var(--text-secondary)]">
                {item.label}
              </span>
              <span className="numeric whitespace-nowrap tabular-nums text-[14px] font-medium text-[var(--text-primary)]">
                {item.display}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-inner-bg)]">
              <div
                data-bar={idx}
                className="h-full rounded-full transition-none"
                style={{ width: `${pct}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
