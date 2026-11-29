/**
 * Drei-Ebenen-Navigation: Startseite → Kategorie → Rechner.
 * Reine Funktionen, damit die Zurück-Logik ohne UI testbar bleibt.
 */

export type NavState<C extends string = string, M extends string = string> =
  | { level: 'home' }
  | { level: 'category'; categoryId: C }
  | {
      level: 'module';
      moduleId: M;
      /** Kategorie des Rechners, für den Zurück-Button */
      categoryId: C;
      /** `true`, wenn der Rechner direkt aus der Suche auf der Startseite geöffnet wurde */
      openedFromSearch: boolean;
    };

export const HOME: NavState<never, never> = { level: 'home' };

export function openCategory<C extends string, M extends string>(categoryId: C): NavState<C, M> {
  return { level: 'category', categoryId };
}

export function openModule<C extends string, M extends string>(
  moduleId: M,
  categoryId: C,
  openedFromSearch: boolean
): NavState<C, M> {
  return { level: 'module', moduleId, categoryId, openedFromSearch };
}

/** Genau eine Ebene zurück: module → category (bzw. home nach Suche), category → home. */
export function goBack<C extends string, M extends string>(state: NavState<C, M>): NavState<C, M> {
  switch (state.level) {
    case 'module':
      return state.openedFromSearch
        ? { level: 'home' }
        : { level: 'category', categoryId: state.categoryId };
    case 'category':
      return { level: 'home' };
    default:
      return state;
  }
}

export function canGoBack(state: NavState): boolean {
  return state.level !== 'home';
}

/** Beschriftung des Zurück-Buttons: Kategorie-Name oder „Übersicht“. */
export function getBackLabel<C extends string, M extends string>(
  state: NavState<C, M>,
  categoryLabel: (id: C) => string
): string | null {
  switch (state.level) {
    case 'module':
      return state.openedFromSearch ? 'Übersicht' : categoryLabel(state.categoryId);
    case 'category':
      return 'Übersicht';
    default:
      return null;
  }
}

/** Schlüssel für die Seitenanimation: ändert sich bei jedem Ebenenwechsel. */
export function getViewKey(state: NavState): string {
  switch (state.level) {
    case 'module':
      return `module:${state.moduleId}`;
    case 'category':
      return `category:${state.categoryId}`;
    default:
      return 'home';
  }
}
