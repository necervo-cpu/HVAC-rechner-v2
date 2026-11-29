export interface DesktopActionBarProps {
  backLabel: string | null;
  onBack: () => void;
  hasActiveModule: boolean;
  resetKey: number;
  onResetModule: () => void;
  isFavorite: boolean;
  favoriteColor?: string;
  onToggleFavorite: () => void;
}

export function DesktopActionBar({
  backLabel,
  onBack,
  hasActiveModule,
  resetKey,
  onResetModule,
  isFavorite,
  favoriteColor,
  onToggleFavorite,
}: DesktopActionBarProps) {
  if (backLabel === null && !hasActiveModule) return null;

  const favLabel = isFavorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen';

  return (
    <div className="desktop-actionbar" role="toolbar" aria-label="Modul-Aktionen">
      <div>
        {backLabel !== null && (
          <button
            type="button"
            onClick={onBack}
            aria-label={`Zurück zu ${backLabel}`}
            className="touch-spring inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-[14px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
          >
            <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Zurück zu {backLabel}</span>
          </button>
        )}
      </div>

      {hasActiveModule && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetModule}
            aria-label="Eingaben zurücksetzen"
            title="Eingaben zurücksetzen"
            className="touch-spring inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-[14px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
          >
            <span
              key={resetKey}
              className={`material-symbols-rounded text-[20px] ${resetKey > 0 ? 'anim-reset-spin' : ''}`}
              aria-hidden="true"
            >
              restart_alt
            </span>
            <span>Zurücksetzen</span>
          </button>

          <button
            type="button"
            onClick={onToggleFavorite}
            aria-pressed={isFavorite}
            aria-label={favLabel}
            title={favLabel}
            className="touch-spring inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
            style={{ color: isFavorite ? favoriteColor : undefined }}
          >
            <span
              className="material-symbols-rounded text-[22px]"
              style={{
                fontVariationSettings: `'FILL' ${isFavorite ? 1 : 0}, 'wght' 450, 'GRAD' 0, 'opsz' 24`,
              }}
              aria-hidden="true"
            >
              star
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
