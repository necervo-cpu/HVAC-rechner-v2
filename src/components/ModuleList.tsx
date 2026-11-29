import { getCategory, type ModuleDefinition, type ModuleId } from '../modules/registry';

interface ModuleListProps {
  modules: readonly ModuleDefinition[];
  onOpen: (id: ModuleId) => void;
  /** Kategorie-Label unter dem Titel zeigen (Trefferliste über alle Kategorien) */
  showCategory?: boolean;
  /** Untertitel der Rechner zeigen (Standard: ja) */
  showSubtitle?: boolean;
  ariaLabel?: string;
}

/** iOS Inset-Grouped-List: eine Karte, Zeilen mit Trennlinie. */
export function ModuleList({
  modules,
  onOpen,
  showCategory = false,
  showSubtitle = true,
  ariaLabel,
}: ModuleListProps) {
  return (
    <ul
      aria-label={ariaLabel}
      className="divide-y divide-[var(--border-separator)] overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-separator)] bg-[var(--bg-elevated)] md:divide-y-0 md:border-0 md:bg-transparent md:grid md:grid-cols-2 md:gap-3"
    >
      {modules.map((mod) => {
        const cat = getCategory(mod.category);
        return (
          <li
            key={mod.id}
            className="md:overflow-hidden md:rounded-[var(--radius-card)] md:border md:border-[var(--border-separator)] md:bg-[var(--bg-elevated)]"
          >
            <button
              type="button"
              onClick={() => onOpen(mod.id)}
              className="touch-spring flex min-h-[64px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors duration-100 active:bg-[var(--surface-inner-hover)]"
            >
              <span
                className="material-symbols-rounded shrink-0 text-[24px]"
                style={{ color: cat.color.varName }}
                aria-hidden="true"
              >
                {mod.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] leading-snug font-semibold text-[var(--text-primary)] line-clamp-2">
                  {mod.title}
                </span>
                {showSubtitle && (
                  <span className="mt-0.5 block text-[13px] leading-snug text-[var(--text-secondary)] line-clamp-2">
                    {mod.subtitle}
                  </span>
                )}
                {showCategory && (
                  <span className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--text-secondary)]">
                    <span
                      className="material-symbols-rounded text-[14px]"
                      style={{ color: cat.color.varName }}
                      aria-hidden="true"
                    >
                      {cat.icon}
                    </span>
                    {cat.label}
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
  );
}
