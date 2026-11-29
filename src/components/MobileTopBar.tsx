export interface MobileTopBarProps {
  isScrolled: boolean;
  onOpenMenu: () => void;
  backLabel: string | null;
  onBack: () => void;
  title: string;
  isHome: boolean;
  hasActiveModule: boolean;
  resetKey: number;
  onResetModule: () => void;
  isFavorite: boolean;
  favoriteColor?: string;
  onToggleFavorite: () => void;
  onShareApp: () => void;
}

export function MobileTopBar({
  isScrolled, onOpenMenu, backLabel, onBack, title, isHome,
  hasActiveModule, resetKey, onResetModule, isFavorite, favoriteColor,
  onToggleFavorite, onShareApp,
}: MobileTopBarProps) {
  const favLabel = isFavorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen';

  return (
    <header className={`mobile-topbar ${isScrolled ? 'is-scrolled' : ''}`}>
      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Menü öffnen"
          title="Menü öffnen"
          className="topbar-icon-btn touch-spring"
        >
          <span className="material-symbols-rounded text-[24px]" aria-hidden="true">menu</span>
        </button>

        {backLabel !== null && (
          <button
            type="button"
            onClick={onBack}
            aria-label={`Zurück zu ${backLabel}`}
            title={`Zurück zu ${backLabel}`}
            className="topbar-icon-btn touch-spring"
          >
            <span className="material-symbols-rounded text-[22px]" aria-hidden="true">arrow_back</span>
          </button>
        )}
      </div>

      <span className="min-w-0 flex-1 truncate px-1 text-center text-[16px] font-semibold tracking-tight text-[var(--text-primary)]">
        {hasActiveModule && !isScrolled ? '' : title}
      </span>

      <div className="flex shrink-0 items-center justify-end gap-0.5">
        {hasActiveModule && (
          <>
            <button
              type="button"
              onClick={onResetModule}
              aria-label="Eingaben zurücksetzen"
              title="Eingaben zurücksetzen"
              className="topbar-icon-btn touch-spring"
            >
              <span
                key={resetKey}
                className={`material-symbols-rounded text-[22px] ${resetKey > 0 ? 'anim-reset-spin' : ''}`}
                aria-hidden="true"
              >
                restart_alt
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleFavorite}
              aria-pressed={isFavorite}
              aria-label={favLabel}
              title={favLabel}
              className="topbar-icon-btn touch-spring"
              style={{ color: isFavorite ? favoriteColor : undefined }}
            >
              <span
                className="material-symbols-rounded text-[22px]"
                style={{ fontVariationSettings: `'FILL' ${isFavorite ? 1 : 0}, 'wght' 450, 'GRAD' 0, 'opsz' 24` }}
                aria-hidden="true"
              >
                star
              </span>
            </button>
          </>
        )}

        {isHome && (
          <button
            type="button"
            onClick={onShareApp}
            aria-label="App teilen"
            title="App teilen"
            className="topbar-icon-btn touch-spring"
          >
            <span className="material-symbols-rounded text-[22px]" aria-hidden="true">ios_share</span>
          </button>
        )}
      </div>
    </header>
  );
}
