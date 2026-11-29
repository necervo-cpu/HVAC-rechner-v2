import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { HomeView } from './HomeView';
import { CategoryView } from './CategoryView';
import { MODULES, getUsedCategories } from '../modules/registry';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Startseite und Kategorie-Ansicht', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  const noop = () => {};

  it('zeigt ohne Suche nur Kategorien, keine Rechner-Kacheln', () => {
    act(() => {
      root.render(
        <HomeView
          query=""
          onQueryChange={noop}
          onOpenCategory={noop}
          onOpenModuleFromSearch={noop}
        />
      );
    });
    const list = container.querySelector('ul[aria-label="Kategorien"]') as HTMLElement;
    expect(list).not.toBeNull();
    // einreihige Liste: kein Mehrspalten-Grid
    expect(container.querySelector('.grid-cols-2')).toBeNull();
    expect(list.className).toContain('divide-y');
    expect(list.querySelectorAll('li button').length).toBe(getUsedCategories().length);
    for (const mod of MODULES) {
      expect(container.textContent).not.toContain(mod.title);
    }
    // „n Rechner“ pro Kategorie, außer bei Kategorien mit ausgeblendeter Anzahl
    for (const cat of getUsedCategories()) {
      const count = MODULES.filter((m) => m.category === cat.id).length;
      expect(container.textContent).toContain(cat.label);
      if (!cat.hideCount) expect(container.textContent).toContain(`${count} Rechner`);
    }
    // keine horizontale Filterleiste mehr
    expect(container.querySelector('[aria-label="Kategorie"]')).toBeNull();
  });

  it('öffnet die gewählte Kategorie', () => {
    const onOpenCategory = vi.fn();
    act(() => {
      root.render(
        <HomeView
          query=""
          onQueryChange={noop}
          onOpenCategory={onOpenCategory}
          onOpenModuleFromSearch={noop}
        />
      );
    });
    const first = container.querySelector(
      'ul[aria-label="Kategorien"] li button'
    ) as HTMLButtonElement;
    act(() => {
      first.click();
    });
    expect(onOpenCategory).toHaveBeenCalledWith(getUsedCategories()[0].id);
  });

  it('zeigt bei Suche statt des Grids die Treffer über alle Kategorien', () => {
    const onFromSearch = vi.fn();
    act(() => {
      root.render(
        <HomeView
          query="pt1000"
          onQueryChange={noop}
          onOpenCategory={noop}
          onOpenModuleFromSearch={onFromSearch}
        />
      );
    });
    expect(container.querySelector('ul[aria-label="Kategorien"]')).toBeNull();
    expect(container.textContent).toContain('NTC / PTC Fühler');
    expect(container.textContent).toContain('Fühler-Leitungsfehler (2-Leiter)');
    expect(container.textContent).toContain('MSR');
    const row = container.querySelector('ul button') as HTMLButtonElement;
    act(() => {
      row.click();
    });
    expect(onFromSearch).toHaveBeenCalledWith('sensor');
  });

  it('zeigt ohne Treffer einen Hinweis mit Zurücksetzen', () => {
    const onQueryChange = vi.fn();
    act(() => {
      root.render(
        <HomeView
          query="xyzxyz"
          onQueryChange={onQueryChange}
          onOpenCategory={noop}
          onOpenModuleFromSearch={noop}
        />
      );
    });
    expect(container.textContent).toContain('Kein Rechner gefunden');
    const reset = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Suche zurücksetzen')
    ) as HTMLButtonElement;
    act(() => {
      reset.click();
    });
    expect(onQueryChange).toHaveBeenCalledWith('');
  });

  it('Kategorie-Ansicht listet nur die Rechner der Kategorie', () => {
    const onOpenModule = vi.fn();
    act(() => {
      root.render(<CategoryView categoryId="hydraulik" onOpenModule={onOpenModule} />);
    });
    expect(container.querySelector('h1')?.textContent).toBe('Hydraulik');
    const rows = container.querySelectorAll('ul > li button');
    const expected = MODULES.filter((m) => m.category === 'hydraulik');
    expect(rows.length).toBe(expected.length);
    expect(container.textContent).not.toContain('NTC / PTC Fühler');
    act(() => {
      (rows[0] as HTMLButtonElement).click();
    });
    expect(onOpenModule).toHaveBeenCalledWith(expected[0].id);
  });

  it('Kategorie MSR listet „NTC / PTC Fühler“ und öffnet den Rechner', () => {
    const onOpenModule = vi.fn();
    act(() => {
      root.render(<CategoryView categoryId="msr" onOpenModule={onOpenModule} />);
    });
    expect(container.querySelector('h1')?.textContent).toBe('MSR');
    expect(container.textContent).toContain('NTC / PTC Fühler');
    const sensorBtn = Array.from(container.querySelectorAll('ul > li button')).find((b) =>
      b.textContent?.includes('NTC / PTC Fühler')
    ) as HTMLButtonElement;
    expect(sensorBtn).toBeDefined();
    act(() => {
      sensorBtn.click();
    });
    expect(onOpenModule).toHaveBeenCalledWith('sensor');
  });
});
