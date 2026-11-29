import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, Suspense } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MODULES, CATEGORIES } from './registry';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Modul-Registry', () => {
  it('IDs sind eindeutig und jede Kategorie existiert', () => {
    const ids = MODULES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of MODULES) expect(CATEGORIES.some((c) => c.id === m.category)).toBe(true);
  });

  it('Kategorie Pumpentechnik steht direkt unter Hydraulik und enthält alle Pumpen-Module', () => {
    const ids = CATEGORIES.map((c) => c.id);
    expect(ids.indexOf('pumpen')).toBe(ids.indexOf('hydraulik') + 1);
    const inPumpen = MODULES.filter((m) => m.category === 'pumpen').map((m) => m.id);
    expect(inPumpen).toEqual(
      expect.arrayContaining([
        'pumpPower',
        'circulatorSizing',
        'npshCheck',
        'pumpReplacement',
        'pumpAffinity',
        'boosterPump',
        'pumpGlycolCorrection',
        'dualPump',
        'pumpTypeDecoder',
      ])
    );
    expect(inPumpen).toHaveLength(9);
  });

  it('nur Temperaturfühler und Fehlercodes blenden die Rechner-Anzahl aus', () => {
    const ohneAnzahl = CATEGORIES.filter((c) => c.hideCount).map((c) => c.id);
    expect(ohneAnzahl.sort()).toEqual(['fehlercode', 'fuehler']);
  });

  it('jedes Modul hat Titel, Icon und Schlagwörter in Kleinschreibung', () => {
    for (const m of MODULES) {
      expect(m.title.length).toBeGreaterThan(0);
      expect(m.icon.length).toBeGreaterThan(0);
      expect(m.keywords.length).toBeGreaterThan(3);
      for (const k of m.keywords) expect(k).toBe(k.toLowerCase());
    }
  });
});

describe('Rauchtest: jedes Modul rendert mit Startwerten', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  for (const mod of MODULES) {
    it(`${mod.id}: rendert ohne Fehler, mit Überschrift und ohne NaN/undefined`, async () => {
      const Component = mod.component;
      await act(async () => {
        root.render(
          <Suspense fallback={null}>
            <Component />
          </Suspense>
        );
      });
      for (let i = 0; i < 50; i++) {
        if (container.querySelector('h1')) break;
        await act(async () => {
          await new Promise((r) => setTimeout(r, 10));
        });
      }
      expect(container.querySelector('h1')).not.toBeNull();
      const text = container.textContent ?? '';
      expect(text).not.toMatch(/NaN|undefined|Infinity/);
    });
  }
});
