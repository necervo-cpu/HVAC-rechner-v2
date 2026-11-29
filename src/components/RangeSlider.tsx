import { useId, type ChangeEvent, type ReactNode } from 'react';
import { parseDecimalInput } from '../lib/numberFormat';
import type { SteppedScale } from '../lib/steppedScale';

export interface RangeSliderProps {
  value: string | number;
  onChange: (value: string) => void;
  /** Untere Grenze (entfällt bei `scale`) */
  min?: number;
  /** Obere Grenze (entfällt bei `scale`) */
  max?: number;
  step?: number;
  /**
   * Optionale gestufte, nicht-lineare Skala. Dann ist die Reglerposition ein
   * gleichmäßiger Schrittindex und `onChange` liefert den zugehörigen Wert.
   */
  scale?: SteppedScale;
  unit?: string;
  minLabel?: ReactNode;
  maxLabel?: ReactNode;
  ariaLabel?: string;
  className?: string;
}

export function RangeSlider({
  value,
  onChange,
  min: minProp,
  max: maxProp,
  step = 1,
  scale,
  unit,
  minLabel,
  maxLabel,
  ariaLabel = 'Schieberegler',
  className = '',
}: RangeSliderProps) {
  const sliderId = useId();
  const min = scale ? scale.min : (minProp ?? 0);
  const max = scale ? scale.max : (maxProp ?? 100);

  // Parse Wert ohne den Originalwert bei Out-of-Bounds zu beschneiden
  const numericVal = typeof value === 'number' ? value : parseDecimalInput(String(value));
  const clampedVal =
    numericVal === null || isNaN(numericVal) ? min : Math.min(max, Math.max(min, numericVal));

  // Position 0–100 %: bei `scale` über den Schrittindex, sonst linear
  const rawPercent = scale
    ? scale.stepCount > 0
      ? (scale.valueToIndex(clampedVal) / scale.stepCount) * 100
      : 0
    : max > min
      ? ((clampedVal - min) / (max - min)) * 100
      : 0;
  const percent = Number.isFinite(rawPercent) ? Math.max(0, Math.min(100, rawPercent)) : 0;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(scale ? String(scale.indexToValue(Number(e.target.value))) : e.target.value);
  };

  const defaultMinText = unit ? `${min} ${unit}` : String(min);
  const defaultMaxText = unit ? `${max} ${unit}` : String(max);

  return (
    <div
      className={`range-slider-container w-full pt-1 pb-0.5 ${className}`}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
    >
      <div className="range-slider-track-wrap relative flex min-h-[44px] h-11 w-full items-center">
        {/* Visueller Track (Hintergrund & gefüllter linker Bereich in Akzentfarbe) */}
        <div className="relative h-1.5 w-full overflow-hidden rounded-full border border-[var(--border-separator)] bg-[var(--surface-inner-bg)]">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-none"
            // Endet exakt in der Mitte des Anfassers (gleiche Formel wie dessen `left`)
            style={{ width: `calc(14px + (100% - 28px) * ${percent / 100})` }}
          />
        </div>

        {/* Visueller iOS Thumb (Anfasser) */}
        <div
          aria-hidden="true"
          className="range-slider-thumb pointer-events-none absolute top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-transform active:scale-105"
          style={{ left: `calc(14px + (100% - 28px) * ${percent / 100})` }}
        >
          <div className="h-2 w-2 rounded-full bg-[var(--accent)] opacity-75" />
        </div>

        {/* Nativer, transparenter Touch-Bereich */}
        <input
          id={sliderId}
          type="range"
          min={scale ? 0 : min}
          max={scale ? scale.stepCount : max}
          step={scale ? 1 : step}
          value={scale ? Math.round(scale.valueToIndex(clampedVal)) : clampedVal}
          onChange={handleChange}
          aria-label={ariaLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={clampedVal}
          aria-valuetext={unit ? `${clampedVal} ${unit}` : undefined}
          className="absolute inset-0 z-10 m-0 h-full w-full cursor-pointer touch-none p-0 opacity-0"
        />
      </div>

      {/* Dezent formatierte Min-/Max-Beschriftung */}
      <div className="-mt-1 flex items-center justify-between text-xs tabular-nums text-[var(--text-tertiary)]">
        <span>{minLabel ?? defaultMinText}</span>
        <span>{maxLabel ?? defaultMaxText}</span>
      </div>
    </div>
  );
}
