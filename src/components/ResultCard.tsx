import { useEffect, useRef, useState } from 'react';
import { shareContent } from '../utils/share';

export type ResultStatusTone = 'ok' | 'warn' | 'error' | 'info';

export interface ResultSecondaryItem {
  label: string;
  value: string;
  unit?: string;
}

export interface ResultCardProps {
  title?: string;
  moduleName?: string;
  primaryLabel: string;
  primaryValue: string;
  primaryUnit?: string;
  status?: {
    label: string;
    tone: ResultStatusTone;
  };
  items?: readonly ResultSecondaryItem[];
  emptyText?: string;
}

const TONE_CLASSES: Record<ResultStatusTone, string> = {
  ok: 'bg-[var(--system-green-tint)] border-[var(--system-green-border)] text-[var(--system-green)]',
  warn: 'bg-[var(--system-yellow-tint)] border-[var(--system-yellow-border)] text-[var(--system-yellow)]',
  error: 'bg-[var(--system-red-tint)] border-[var(--system-red-border)] text-[var(--system-red)]',
  info: 'bg-[var(--surface-inner-bg)] border-[var(--border-separator)] text-[var(--text-secondary)]',
};

/**
 * Erzeugt einen sauberen Klartext aus den ResultCard-Daten:
 * Zeile 1: Modulname / Titel (falls verfügbar)
 * Zeile 2: Haupt-Ergebnis (Label: Wert Einheit)
 * Darunter: Detailzeilen als Bullet-Liste (• Label: Wert Einheit)
 * Letzte Zeile: Status/Warnung mit ⚠ (falls vorhanden)
 */
export function formatResultText({
  title,
  moduleName,
  primaryLabel,
  primaryValue,
  primaryUnit,
  items = [],
  status,
}: {
  title?: string;
  moduleName?: string;
  primaryLabel: string;
  primaryValue: string;
  primaryUnit?: string;
  items?: readonly ResultSecondaryItem[];
  status?: { label: string; tone?: ResultStatusTone };
}): string {
  const lines: string[] = [];
  const name = moduleName?.trim() || title?.trim();
  if (name) {
    lines.push(name);
  }

  const unitPart = primaryUnit ? ` ${primaryUnit}` : '';
  lines.push(`${primaryLabel}: ${primaryValue}${unitPart}`);

  for (const item of items) {
    const itemUnitPart = item.unit ? ` ${item.unit}` : '';
    lines.push(`• ${item.label}: ${item.value}${itemUnitPart}`);
  }

  if (status?.label) {
    lines.push(`⚠ ${status.label}`);
  }

  return lines.join('\n');
}

export function ResultCard({
  title,
  moduleName,
  primaryLabel,
  primaryValue,
  primaryUnit,
  status,
  items = [],
  emptyText,
}: ResultCardProps) {
  const [copied, setCopied] = useState(false);
  const [pulse, setPulse] = useState(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (primaryValue && !emptyText) {
      setPulse(true);
      const timer = setTimeout(() => setPulse(false), 240);
      return () => clearTimeout(timer);
    }
  }, [primaryValue, emptyText]);

  const handleShare = async () => {
    const text = formatResultText({
      title,
      moduleName,
      primaryLabel,
      primaryValue,
      primaryUnit,
      items,
      status,
    });

    const shareTitle = moduleName || title || primaryLabel;
    const res = await shareContent({
      title: shareTitle,
      text,
    });

    if (res === 'copied') {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
      setCopied(true);
      copiedTimerRef.current = setTimeout(() => {
        setCopied(false);
        copiedTimerRef.current = null;
      }, 1500);
    }
  };

  return (
    <section
      aria-label={title ?? primaryLabel}
      className="relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-separator)] bg-[var(--bg-elevated)] px-5 py-5 before:absolute before:top-0 before:left-0 before:right-0 before:h-[3px] before:bg-[var(--accent)]"
    >
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0 flex-1">
          {title && (
            <p className="mb-1 text-[13px] font-medium text-[var(--text-secondary)]">{title}</p>
          )}
          <p className="text-[14px] font-medium text-[var(--text-secondary)]">{primaryLabel}</p>
        </div>
        {!emptyText && (
          <button
            type="button"
            onClick={handleShare}
            aria-label={copied ? 'Ergebnis kopiert' : 'Ergebnis teilen'}
            title={copied ? 'Ergebnis in Zwischenablage kopiert' : 'Ergebnis teilen'}
            className={`touch-spring -mr-2 -mt-2 flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full transition-all ${
              copied
                ? 'text-[var(--system-green)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span className="material-symbols-rounded text-[22px]" aria-hidden="true">
              {copied ? 'check' : 'ios_share'}
            </span>
          </button>
        )}
      </div>

      {status && (
        <div className="mt-2 flex">
          <span
            className={`status-pill inline-flex max-w-full items-center whitespace-normal break-words rounded-2xl border px-3 py-1 text-left text-[12px] font-semibold leading-snug ${TONE_CLASSES[status.tone]}`}
          >
            {status.label}
          </span>
        </div>
      )}

      {emptyText ? (
        <p className="mt-3 text-[15px] text-[var(--text-tertiary)]">{emptyText}</p>
      ) : (
        <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span
            className={`numeric min-w-0 break-words leading-tight tabular-nums font-[var(--font-mono)] text-[var(--text-display)] font-semibold tracking-tight text-[var(--text-primary)] transition-all ${
              pulse ? 'anim-val-pulse text-[var(--accent)]' : ''
            }`}
          >
            {primaryValue}
          </span>
          {primaryUnit && (
            <span className="metric-unit whitespace-nowrap text-[1.1rem] font-medium text-[var(--text-secondary)]">
              {primaryUnit}
            </span>
          )}
        </div>
      )}

      {items.length > 0 && !emptyText && (
        <div className="mt-4 border-t border-[var(--border-separator)] pt-2">
          {items.map((item, idx) => (
            <div
              key={`${item.label}-${idx}`}
              className="flex flex-col gap-1 border-b border-[var(--border-separator)] py-2.5 last:border-b-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:min-h-[44px] sm:py-2"
            >
              <span className="text-[13px] font-medium text-[var(--text-secondary)] sm:shrink-0 sm:text-[14px]">
                {item.label}
              </span>
              <span className="numeric min-w-0 flex-1 break-words whitespace-normal text-left sm:text-right tabular-nums font-[var(--font-mono)] text-[14px] sm:text-[15px] font-medium text-[var(--text-primary)]">
                {item.value}
                {item.unit ? (
                  <span className="ml-1 whitespace-nowrap text-[13px] font-normal text-[var(--text-secondary)]">
                    {item.unit}
                  </span>
                ) : null}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
