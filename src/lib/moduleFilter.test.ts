import { describe, expect, it } from 'vitest';
import { filterModules, type SearchableModule } from './moduleFilter';

const MODS: SearchableModule[] = [
  {
    title: 'Leitungsquerschnitt & Δu',
    subtitle: 'DC, 1-phasig AC, 3-phasig Drehstrom',
    keywords: ['kabel', 'spannungsfall', '230v'],
    category: 'elektro',
  },
  {
    title: 'NTC / PTC Fühler',
    subtitle: 'Temperatur ↔ Widerstand',
    keywords: ['pt1000', 'ntc', 'ohm'],
    category: 'msr',
  },
];

describe('filterModules', () => {
  it('zeigt bei leerer Suche und ohne Kategorie alle Module', () => {
    expect(filterModules(MODS, '', null)).toHaveLength(2);
    expect(filterModules(MODS, '   ', null)).toHaveLength(2);
  });

  it('filtert bei leerer Suche nach genau einer Kategorie', () => {
    const result = filterModules(MODS, '', 'msr');
    expect(result).toHaveLength(1);
    expect(result[0].category).toBe('msr');
  });

  it('sucht über alle Kategorien, sobald getippt wird', () => {
    const result = filterModules(MODS, 'pt1000', 'elektro');
    expect(result.map((m) => m.category)).toEqual(['msr']);
  });

  it('ignoriert Groß-/Kleinschreibung und findet Titel, Untertitel, Stichwörter', () => {
    expect(filterModules(MODS, 'KABEL', null)).toHaveLength(1);
    expect(filterModules(MODS, 'drehstrom', null)).toHaveLength(1);
    expect(filterModules(MODS, 'fühler', null)).toHaveLength(1);
  });

  it('verlangt, dass alle getippten Wörter vorkommen', () => {
    expect(filterModules(MODS, 'kabel 230v', null)).toHaveLength(1);
    expect(filterModules(MODS, 'kabel pt1000', null)).toHaveLength(0);
  });

  it('liefert bei keinem Treffer eine leere Liste', () => {
    expect(filterModules(MODS, 'xyz', null)).toEqual([]);
  });
});
