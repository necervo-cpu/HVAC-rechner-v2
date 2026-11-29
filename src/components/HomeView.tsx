import { useMemo, useState } from 'react';
import { filterModules } from '../lib/moduleFilter';
import {
  getUsedCategories,
  getVisibleModules,
  type CategoryId,
  type ModuleId,
} from '../modules/registry';
import { useBetaUnlock } from '../hooks/useBetaUnlock';
import { ModuleList } from './ModuleList';
import { useFavorites } from '../hooks/useFavorites';
import { useRecentCalculators } from '../hooks/useRecentCalculators';
import { getCategory } from '../modules/registry';
import { InstallSheet } from './InstallSheet';

interface HomeViewProps {
  query: string;
  onQueryChange: (query: string) => void;
  onOpenCategory: (id: CategoryId) => void;
  /** Rechner direkt aus der Suche geöffnet */
  onOpenModuleFromSearch: (id: ModuleId) => void;
}

export function HomeView({
  query,
  onQueryChange,
  onOpenCategory,
  onOpenModuleFromSearch,
}: HomeViewProps) {
  // BETA-Rechner sind ohne Freischaltung überall unsichtbar (Suche, Zuletzt, Favoriten, Kategorien)
  const betaUnlocked = useBetaUnlock();
  const visibleModules = useMemo(() => getVisibleModules(betaUnlocked), [betaUnlocked]);
  const categories = useMemo(() => getUsedCategories(betaUnlocked), [betaUnlocked]);
  const isSearching = query.trim().length > 0;
  const results = useMemo(() => filterModules(visibleModules, query, null), [visibleModules, query]);
  const { favorites } = useFavorites();
  const [installOpen, setInstallOpen] = useState(false);
  const { recent } = useRecentCalculators();
  const recentModules = useMemo(
    () =>
      recent
        .map((id) => visibleModules.find((m) => m.id === id))
        .filter((m): m is (typeof visibleModules)[number] => m !== undefined),
    [recent, visibleModules]
  );
  // Nur noch vorhandene Rechner, in der Reihenfolge des Anpinnens
  const favoriteModules = useMemo(
    () =>
      favorites
        .map((id) => visibleModules.find((m) => m.id === id))
        .filter((m): m is (typeof visibleModules)[number] => m !== undefined),
    [favorites, visibleModules]
  );

  return (
    <div>
      <h1 className="mb-3 text-[28px] leading-tight font-bold tracking-tight text-[var(--text-primary)]">
        Rechner
      </h1>

      <div className="search">
        <span className="material-symbols-rounded text-[22px]" aria-hidden="true">
          search
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Suchen…"
          aria-label="Rechner suchen"
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="search"
          className="[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Suche leeren"
            className="touch-spring -mr-2 flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        )}
      </div>

      {isSearching ? (
        results.length === 0 ? (
          <div role="status" className="flex flex-col items-center gap-3 py-12 text-center">
            <span
              className="material-symbols-rounded text-[36px] text-[var(--text-tertiary)]"
              aria-hidden="true"
            >
              search_off
            </span>
            <p className="text-[16px] font-medium text-[var(--text-primary)]">
              Kein Rechner gefunden
            </p>
            <button
              type="button"
              onClick={() => onQueryChange('')}
              className="min-h-[44px] rounded-[var(--radius-control)] border border-[var(--color-border-control)] bg-[var(--color-card)] px-4 text-[15px] font-semibold text-[var(--accent)] transition-transform duration-100 active:scale-95"
            >
              Suche zurücksetzen
            </button>
          </div>
        ) : (
          <>
            <ModuleList modules={results} onOpen={onOpenModuleFromSearch} showCategory />
            <p className="sr-only" role="status">
              {results.length} gefunden
            </p>
          </>
        )
      ) : (
        <>
          {recentModules.length > 0 && (
            <section className="mb-6" aria-labelledby="recent-heading">
              <h2
                id="recent-heading"
                className="mb-1.5 px-1 text-[13px] font-semibold text-[var(--text-secondary)]"
              >
                Zuletzt verwendet
              </h2>
              <ul className="tab-strip">
                {recentModules.map((m) => {
                  const cat = getCategory(m.category);
                  return (
                    <li key={m.id} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenModuleFromSearch(m.id)}
                        className="tab-pill touch-spring text-[14px] text-[var(--text-primary)]"
                      >
                        <span
                          className="material-symbols-rounded text-[20px]"
                          style={{ color: cat.color.varName }}
                          aria-hidden="true"
                        >
                          {cat.icon}
                        </span>
                        <span>{m.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {favoriteModules.length > 0 && (
            <section className="mb-6" aria-labelledby="favorites-heading">
              <h2
                id="favorites-heading"
                className="mb-1.5 px-1 text-[13px] font-semibold text-[var(--text-secondary)]"
              >
                Favoriten
              </h2>
              <ModuleList
                modules={favoriteModules}
                onOpen={onOpenModuleFromSearch}
                showSubtitle={false}
                ariaLabel="Favoriten"
              />
            </section>
          )}
          {favoriteModules.length > 0 && (
            <h2 className="mb-1.5 px-1 text-[13px] font-semibold text-[var(--text-secondary)]">
              Kategorien
            </h2>
          )}
          <ul
            aria-label="Kategorien"
            className="divide-y divide-[var(--border-separator)] overflow-hidden rounded-[var(--radius-card)] border border-[var(--glass-border)] bg-[var(--glass-bg)] md:divide-y-0 md:border-0 md:bg-transparent md:grid md:grid-cols-2 md:gap-3"
          >
            {categories.map((cat) => {
              const count = cat.hideCount
                ? 0
                : visibleModules.filter((m) => m.category === cat.id).length;
              return (
                <li
                  key={cat.id}
                  className="md:overflow-hidden md:rounded-[var(--radius-card)] md:border md:border-[var(--glass-border)] md:bg-[var(--glass-bg)]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenCategory(cat.id)}
                    className="flex min-h-[64px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors duration-100 active:bg-[var(--surface-inner-hover)]"
                  >
                    <span
                      className="material-symbols-rounded shrink-0 text-[24px]"
                      style={{ color: cat.color.varName }}
                      aria-hidden="true"
                    >
                      {cat.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="block text-[16px] leading-tight font-bold text-[var(--text-primary)]">
                          {cat.label}
                        </span>
                        {cat.badge && (
                          <span className="status-pill inline-flex items-center rounded-full border border-[var(--system-orange-border)] bg-[var(--system-orange-tint)] px-2 py-0.5 text-[12px] font-semibold text-[var(--system-orange)]">
                            {cat.badge}
                          </span>
                        )}
                      </span>
                      {!cat.hideCount && (
                        <span className="mt-0.5 block text-[13px] text-[var(--text-secondary)]">
                          {count} Rechner
                        </span>
                      )}
                    </span>
                    <span
                      className="material-symbols-rounded shrink-0 text-[22px] text-[var(--text-tertiary)]"
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 pb-[env(safe-area-inset-bottom,0px)]">
            <button
              type="button"
              onClick={() => setInstallOpen(true)}
              className="touch-spring flex min-h-[64px] w-full [hyphens:none] items-center gap-3.5 rounded-[var(--radius-card)] border border-[var(--border-separator)] bg-[var(--bg-elevated)] px-4 py-3 text-left transition-colors active:bg-[var(--surface-inner-hover)]"
            >
              <span
                className="material-symbols-rounded shrink-0 text-[24px] text-[var(--text-secondary)]"
                aria-hidden="true"
              >
                install_mobile
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] leading-tight font-semibold text-[var(--text-primary)]">
                  App auf dem Smartphone installieren
                </span>
                <span className="mt-0.5 block text-[13px] text-[var(--text-secondary)]">
                  Anleitung für iOS &amp; Android (Offline-Nutzung)
                </span>
              </span>
              <span
                className="material-symbols-rounded shrink-0 text-[22px] text-[var(--text-tertiary)]"
                aria-hidden="true"
              >
                chevron_right
              </span>
            </button>

            <aside
              role="note"
              className="mt-4 flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--system-yellow-border)] bg-[var(--system-yellow-tint)] p-4"
            >
              <span
                className="material-symbols-rounded shrink-0 text-[24px] text-[var(--system-yellow)]"
                aria-hidden="true"
              >
                warning
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-bold text-[var(--text-primary)]">
                  Wichtiger Hinweis
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-primary)]">
                  Die Berechnungen dienen ausschließlich zur ersten fachlichen Einschätzung und
                  Orientierung. Trotz sorgfältiger Prüfung können Fehler oder Abweichungen auftreten
                  – eine eigenständige fachliche Kontrolle nach geltenden Normen und
                  Herstellerangaben ist in jedem Fall erforderlich.
                </p>
              </div>
            </aside>
          </div>
          <InstallSheet isOpen={installOpen} onClose={() => setInstallOpen(false)} />
        </>
      )}
    </div>
  );
}
