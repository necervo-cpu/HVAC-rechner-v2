import { useEffect, useState } from 'react';
import {
  getUsedCategories,
  getVisibleModules,
  type CategoryId,
} from '../modules/registry';
import type { ThemeMode } from '../lib/theme-init';

export interface AppSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeLevel: 'home' | 'category' | 'module';
  activeCategoryId: CategoryId | null;
  onSelectHome: () => void;
  onSelectCategory: (id: CategoryId) => void;
  betaUnlocked: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  needRefresh: boolean;
  version: string;
}

export function AppSidebar({
  isOpen,
  onClose,
  activeLevel,
  activeCategoryId,
  onSelectHome,
  onSelectCategory,
  betaUnlocked,
  theme,
  onToggleTheme,
  onOpenSettings,
  needRefresh,
  version,
}: AppSidebarProps) {
  const [isMobileDrawer, setIsMobileDrawer] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 1023px)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => setIsMobileDrawer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const categories = getUsedCategories(betaUnlocked);
  const visibleModules = getVisibleModules(betaUnlocked);
  const hideClosedDrawer = isMobileDrawer && !isOpen;

  return (
    <>
      <div
        className={`app-drawer-backdrop ${isOpen ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={onClose}
      />
      <aside
        className={`app-sidebar ${isOpen ? 'is-open' : ''}`}
        aria-label="Hauptnavigation"
        aria-hidden={hideClosedDrawer || undefined}
        inert={hideClosedDrawer}
      >
        <div className="sidebar-brand">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="material-symbols-rounded shrink-0 text-[26px] text-[var(--accent)]"
              aria-hidden="true"
            >
              hvac
            </span>
            <div className="min-w-0">
              <div className="truncate text-[15px] font-bold leading-tight tracking-tight text-[var(--text-primary)]">
                HVAC-R Rechner
              </div>
              <div className="text-[12px] tabular-nums text-[var(--text-secondary)]">
                v{version}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Menü schließen"
            className="drawer-close-btn"
          >
            <span className="material-symbols-rounded text-[22px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <nav className="sidebar-nav">
          <div>
            <button
              type="button"
              onClick={() => {
                onSelectHome();
                onClose();
              }}
              className={`sidebar-nav-btn ${activeLevel === 'home' ? 'is-active' : ''}`}
            >
              <span className="material-symbols-rounded text-[22px]" aria-hidden="true">
                home
              </span>
              <span className="min-w-0 flex-1 truncate">Startseite</span>
            </button>
          </div>

          <div>
            <div className="sidebar-section-label">Kategorien</div>
            <ul className="flex flex-col gap-0.5">
              {categories.map((cat) => {
                const isActive = activeCategoryId === cat.id && activeLevel !== 'home';
                const count = visibleModules.filter((m) => m.category === cat.id).length;
                return (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory(cat.id);
                        onClose();
                      }}
                      className={`sidebar-nav-btn ${isActive ? 'is-active' : ''}`}
                    >
                      <span
                        className="material-symbols-rounded text-[22px]"
                        style={{ color: cat.color.varName }}
                        aria-hidden="true"
                      >
                        {cat.icon}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{cat.label}</span>
                      {cat.badge ? (
                        <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                          {cat.badge}
                        </span>
                      ) : !cat.hideCount ? (
                        <span className="text-[12px] font-semibold tabular-nums text-[var(--text-secondary)]">
                          {count}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Zum hellen Modus wechseln' : 'Zum dunklen Modus wechseln'
            }
            className="sidebar-action-btn"
          >
            <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
            <span className="min-w-0 flex-1 truncate text-left">
              {theme === 'dark' ? 'Heller Modus' : 'Dunkler Modus'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onClose();
            }}
            aria-label="Einstellungen öffnen"
            className="sidebar-action-btn relative"
          >
            <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
              settings
            </span>
            <span className="min-w-0 flex-1 truncate text-left">Einstellungen</span>
            {needRefresh && <span className="status-dot settings-update-dot" aria-hidden="true" />}
          </button>
        </div>
      </aside>
    </>
  );
}
