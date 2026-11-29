export interface SearchableModule {
  title: string;
  subtitle: string;
  keywords: readonly string[];
  category: string;
}

function normalize(text: string): string {
  return text.toLocaleLowerCase('de-DE').trim();
}

/**
 * Leere Suche: filtert nach Kategorie (`null` = alle).
 * Nicht leere Suche: durchsucht alle Module (Kategorie wird ignoriert) in
 * Titel, Untertitel und Stichwörtern. Jedes getippte Wort muss vorkommen.
 */
export function filterModules<T extends SearchableModule>(
  modules: readonly T[],
  query: string,
  category: string | null
): T[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);

  if (terms.length === 0) {
    return category ? modules.filter((m) => m.category === category) : [...modules];
  }

  return modules.filter((m) => {
    const haystack = normalize([m.title, m.subtitle, ...m.keywords].join(' '));
    return terms.every((term) => haystack.includes(term));
  });
}
