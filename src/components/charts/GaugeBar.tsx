import { percentOf } from './chartMath';

export type GaugeTone = 'ok' | 'warn' | 'critical';

export interface GaugeZone {
  /** Obergrenze der Zone, die letzte Zone endet bei `max` */
  to: number;
  tone: GaugeTone;
}

export interface GaugeBarProps {
  value: number;
  min: number;
  max: number;
  /** Aufsteigend nach `to`; die erste Zone beginnt bei `min` */
  zones: readonly GaugeZone[];
  /** Beschriftungen unter dem Balken, Standard: `min`, Zonengrenzen und `max` */
  labels?: readonly number[];
  formatValue?: (v: number) => string;
  /** Bezeichnung für Screenreader und kleine Überschrift */
  label: string;
  unit?: string;
  className?: string;
}

const ZONE_COLOR: Record<GaugeTone, string> = {
  ok: 'var(--system-green)',
  warn: 'var(--system-yellow)',
  critical: 'var(--system-red)',
};

const defaultFormat = (v: number) =>
  Number.isFinite(v) ? String(Number(v.toFixed(2))).replace('.', ',') : '—';

/** Ampel-Skala: Farbzonen mit Marker für den Istwert. */
export function GaugeBar({
  value,
  min,
  max,
  zones,
  labels,
  formatValue = defaultFormat,
  label,
  unit,
  className = '',
}: GaugeBarProps) {
  const bounds = labels ?? [min, ...zones.slice(0, -1).map((z) => z.to), max];
  const markerPct = percentOf(value, min, max);

  let from = min;
  const segments = zones.map((z) => {
    const to = Math.min(z.to, max);
    const seg = {
      left: percentOf(from, min, max),
      width: Math.max(0, percentOf(to, min, max) - percentOf(from, min, max)),
      tone: z.tone,
    };
    from = to;
    return seg;
  });

  return (
    <div
      className={`rounded-[var(--radius-card)] border border-[var(--border-separator)] bg-[var(--bg-elevated)] px-4 py-3 ${className}`}
    >
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="text-[13px] text-[var(--text-secondary)]">{label}</span>
        <span className="numeric whitespace-nowrap tabular-nums text-[13px] font-medium text-[var(--text-primary)]">
          {formatValue(value)}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>

      <div
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Number.isFinite(value) ? value : undefined}
        aria-valuetext={`${formatValue(value)}${unit ? ` ${unit}` : ''}`}
        className="relative mx-2 h-2.5"
      >
        <div className="absolute inset-0 overflow-hidden rounded-full">
          {segments.map((s, i) => (
            <div
              key={i}
              data-zone={s.tone}
              className="absolute inset-y-0"
              style={{
                left: `${s.left}%`,
                width: `${s.width}%`,
                backgroundColor: ZONE_COLOR[s.tone],
                opacity: 0.8,
              }}
            />
          ))}
        </div>
        {/* Istwert-Marker */}
        <div
          data-marker
          className="pointer-events-none absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[var(--text-primary)] bg-[var(--bg-elevated)] transition-none"
          style={{ left: `${markerPct}%` }}
        />
      </div>

      <div className="relative mx-2 mt-2.5 h-4">
        {bounds.map((b, i) => (
          <span
            key={`${b}-${i}`}
            className="absolute top-0 -translate-x-1/2 whitespace-nowrap tabular-nums text-[12px] text-[var(--text-tertiary)]"
            style={{ left: `${percentOf(b, min, max)}%` }}
          >
            {formatValue(b)}
          </span>
        ))}
      </div>
    </div>
  );
}
