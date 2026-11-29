import { useRef, type KeyboardEvent } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel = 'Auswahl',
}: SegmentedControlProps<T>) {
  const count = options.length;
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectByIndex = (nextIndex: number) => {
    if (count === 0) return;
    const wrapped = (nextIndex + count) % count;
    const next = options[wrapped];
    if (!next) return;
    onChange(next.value);
    tabRefs.current[wrapped]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        e.preventDefault();
        selectByIndex(idx + 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        e.preventDefault();
        selectByIndex(idx - 1);
        break;
      case 'Home':
        e.preventDefault();
        selectByIndex(0);
        break;
      case 'End':
        e.preventDefault();
        selectByIndex(count - 1);
        break;
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="segmented-control relative w-full items-center"
    >
      {/* Gleitender aktiver Hintergrund-Indikator (Sliding Pill) */}
      {count > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-[calc(var(--radius-control)-4px)] border border-[var(--segmented-active-border)] bg-[var(--segmented-active-bg)] transition-transform duration-[240ms] ease-[var(--ease-apple-spring)]"
          style={{
            width: `calc((100% - 8px) / ${count})`,
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />
      )}

      {options.map((option, idx) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`relative z-10 flex min-h-[44px] min-w-0 flex-1 items-center justify-center rounded-[calc(var(--radius-control)-4px)] px-2 text-center text-[13px] sm:text-[14px] font-semibold truncate transition-colors duration-150 active:scale-[0.98] ${
              active
                ? 'text-[var(--segmented-active-text)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
