import { describe, expect, it } from 'vitest';
import {
  CATEGORIES,
  MODULES,
  getUsedCategories,
  getVisibleModules,
  isBetaModule,
  type ModuleDefinition,
} from './registry';

describe('BETA-Sichtbarkeit', () => {
  it('mit Freischaltung ist alles sichtbar, ohne nur Nicht-BETA', () => {
    expect(getVisibleModules(true)).toHaveLength(MODULES.length);
    const hidden = MODULES.filter((m) => isBetaModule(m));
    expect(getVisibleModules(false)).toHaveLength(MODULES.length - hidden.length);
    expect(getVisibleModules(false).some((m) => isBetaModule(m))).toBe(false);
  });

  it('Temperaturfühler und Fehlercodes sind BETA und ohne PIN unsichtbar', () => {
    const ohnePin = getUsedCategories(false).map((c) => c.id);
    expect(ohnePin).not.toContain('fuehler');
    expect(ohnePin).not.toContain('fehlercode');
    const mitPin = getUsedCategories(true).map((c) => c.id);
    expect(mitPin).toContain('fuehler');
    expect(mitPin).toContain('fehlercode');
  });

  it('erkennt BETA am Modul und an der Kategorie', () => {
    const base = MODULES[0];
    expect(isBetaModule(base)).toBe(false);
    expect(isBetaModule({ ...base, beta: true } as ModuleDefinition)).toBe(true);
  });

  it('versteckt ein BETA-Modul ohne Freischaltung', () => {
    const original = MODULES[0];
    (original as { beta?: boolean }).beta = true;
    try {
      expect(getVisibleModules(false).some((m) => m.id === original.id)).toBe(false);
      expect(getVisibleModules(true).some((m) => m.id === original.id)).toBe(true);
    } finally {
      delete (original as { beta?: boolean }).beta;
    }
  });

  it('versteckt eine BETA-Kategorie samt Rechnern und lässt sie nach Freischaltung zu', () => {
    const cat = CATEGORIES.find((c) => c.id === 'schemen');
    expect(cat).toBeDefined();
    (cat as { beta?: boolean }).beta = true;
    try {
      expect(getUsedCategories(false).some((c) => c.id === 'schemen')).toBe(false);
      expect(getVisibleModules(false).some((m) => m.category === 'schemen')).toBe(false);
      expect(getUsedCategories(true).some((c) => c.id === 'schemen')).toBe(true);
    } finally {
      delete (cat as { beta?: boolean }).beta;
    }
  });
});
