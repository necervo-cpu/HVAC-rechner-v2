import { createPortal } from 'react-dom';

/** Spinner mit Statuszeile und durchlaufendem Ladebalken (Akzentfarbe). */
export function UpdateProgress({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="w-full space-y-2">
      <div className="flex items-center justify-center gap-2 text-[14px] font-medium text-[var(--text-primary)]">
        <span
          className="material-symbols-rounded animate-spin text-[18px] text-[var(--accent)]"
          style={{ animationDuration: '2s' }}
          aria-hidden="true"
        >
          progress_activity
        </span>
        <span>{label}</span>
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full border border-[var(--border-separator)] bg-[var(--surface-inner-bg)]">
        <div className="update-bar-sheen" aria-hidden="true" />
      </div>
    </div>
  );
}

export interface UpdateOverlayProps {
  title?: string;
  label: string;
  progress: number;
  onDismiss?: () => void;
}

/**
 * Overlay mit zentrierter nativer iOS-Karte und animiertem Ladebalken,
 * bis der Reload greift. progress: 0 bis 100.
 * Zentriertes Header-Icon, Version im Titel, Fortschrittszeile und Hintergrund-Aktion.
 */
export function UpdateOverlay({
  title = 'App-Aktualisierung',
  label,
  progress,
  onDismiss,
}: UpdateOverlayProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return createPortal(
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="update-overlay-title"
      className="update-overlay"
    >
      <div className="update-modal modal-card">
        <span
          className="material-symbols-rounded animate-spin update-modal__icon"
          style={{ animationDuration: '2s', animationDirection: 'reverse' }}
          aria-hidden="true"
        >
          sync
        </span>

        <h2 id="update-overlay-title" className="update-modal__title">
          {title}
        </h2>
        <p role="status" aria-live="polite" className="update-modal__status">
          {label}
        </p>

        <div className="update-modal__progress">
          <div className="update-modal__row">
            <span>Fortschritt</span>
            <span>{Math.round(clampedProgress)}%</span>
          </div>
          <div
            className="update-modal__track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={clampedProgress}
          >
            <div
              className="update-modal__fill"
              style={{ transform: `scaleX(${clampedProgress / 100})` }}
            />
          </div>
        </div>

        {onDismiss && (
          <button type="button" onClick={onDismiss} className="update-modal__dismiss">
            Im Hintergrund fortsetzen / Abbrechen
          </button>
        )}
      </div>
    </div>,
    document.body
  );
}
