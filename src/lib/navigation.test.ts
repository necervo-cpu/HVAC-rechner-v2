import { describe, expect, it } from 'vitest';
import {
  HOME,
  canGoBack,
  getBackLabel,
  getViewKey,
  goBack,
  openCategory,
  openModule,
  type NavState,
} from './navigation';

const label = (id: string) => ({ hydraulik: 'Hydraulik', elektro: 'Elektro' })[id] ?? id;

describe('Navigation: drei Ebenen', () => {
  it('beginnt auf der Startseite ohne Zurück', () => {
    expect(HOME.level).toBe('home');
    expect(canGoBack(HOME)).toBe(false);
    expect(getBackLabel(HOME, label)).toBeNull();
    expect(goBack(HOME)).toBe(HOME);
  });

  it('home → Kategorie → Rechner und jeweils genau eine Ebene zurück', () => {
    const cat = openCategory('hydraulik');
    expect(cat).toEqual({ level: 'category', categoryId: 'hydraulik' });

    const mod = openModule('mag', 'hydraulik', false);
    expect(mod).toEqual({
      level: 'module',
      moduleId: 'mag',
      categoryId: 'hydraulik',
      openedFromSearch: false,
    });

    expect(goBack(mod)).toEqual({ level: 'category', categoryId: 'hydraulik' });
    expect(goBack(goBack(mod))).toEqual({ level: 'home' });
    expect(goBack(goBack(goBack(mod)))).toEqual({ level: 'home' });
  });

  it('aus der Suche geöffneter Rechner geht direkt zurück zur Startseite', () => {
    const mod = openModule('cable', 'elektro', true);
    expect(goBack(mod)).toEqual({ level: 'home' });
  });

  it('Zurück-Beschriftung: Kategorie-Name, „Übersicht“ oder nichts', () => {
    expect(getBackLabel(openCategory('hydraulik'), label)).toBe('Übersicht');
    expect(getBackLabel(openModule('mag', 'hydraulik', false), label)).toBe('Hydraulik');
    expect(getBackLabel(openModule('mag', 'hydraulik', true), label)).toBe('Übersicht');
  });

  it('canGoBack ist auf Kategorie- und Rechner-Ebene wahr', () => {
    expect(canGoBack(openCategory('elektro'))).toBe(true);
    expect(canGoBack(openModule('cable', 'elektro', false))).toBe(true);
  });

  it('liefert pro Ansicht einen eigenen Schlüssel', () => {
    const states: NavState[] = [
      HOME,
      openCategory('hydraulik'),
      openCategory('elektro'),
      openModule('mag', 'hydraulik', false),
      openModule('thermal', 'hydraulik', false),
    ];
    const keys = states.map(getViewKey);
    expect(new Set(keys).size).toBe(states.length);
  });

  it('verändert den übergebenen Zustand nicht', () => {
    const mod = openModule('mag', 'hydraulik', false);
    const copy = JSON.parse(JSON.stringify(mod));
    goBack(mod);
    expect(mod).toEqual(copy);
  });
});
