import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { HomeView } from './HomeView';
import { FavoritesContext, type FavoritesApi } from '../hooks/useFavorites';
import { MODULES } from '../modules/registry';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function api(favorites: string[]): FavoritesApi {
  return {
    favorites,
    isFavorite: (id) => favorites.includes(id),
    toggleFavorite: () => {},
    clearFavorites: () => {},
  };
}

describe('Favoriten auf der Startseite', () => {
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

  const render = (favorites: string[], query = '', onOpen = vi.fn()) =>
    act(() => {
      root.render(
        <FavoritesContext.Provider value={api(favorites)}>
          <HomeView
            query={query}
            onQueryChange={() => {}}
            onOpenCategory={() => {}}
            onOpenModuleFromSearch={onOpen}
          />
        </FavoritesContext.Provider>
      );
    });

  it('ohne Favoriten gibt es keinen Abschnitt', () => {
    render([]);
    expect(container.querySelector('[aria-label="Favoriten"]')).toBeNull();
    expect(container.textContent).not.toContain('Favoriten');
    expect(container.querySelector('[aria-label="Kategorien"]')).not.toBeNull();
  });

  it('zeigt Favoriten in Anpin-Reihenfolge über den Kategorien', () => {
    render(['mag', 'cable']);
    const list = container.querySelector('[aria-label="Favoriten"]')!;
    const titles = [...list.querySelectorAll('li')].map((li) => li.textContent ?? '');
    expect(titles).toHaveLength(2);
    expect(titles[0]).toContain(MODULES.find((m) => m.id === 'mag')!.title);
    expect(titles[1]).toContain(MODULES.find((m) => m.id === 'cable')!.title);
    const heading = [...container.querySelectorAll('h2')].map((h) => h.textContent);
    expect(heading).toEqual(['Favoriten', 'Kategorien']);
    expect(
      list.compareDocumentPosition(container.querySelector('[aria-label="Kategorien"]')!) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('unbekannte IDs werden ignoriert; nur unbekannte → kein Abschnitt', () => {
    render(['gibt-es-nicht']);
    expect(container.querySelector('[aria-label="Favoriten"]')).toBeNull();
    render(['gibt-es-nicht', 'cable']);
    expect(
      container.querySelector('[aria-label="Favoriten"]')!.querySelectorAll('li')
    ).toHaveLength(1);
  });

  it('Antippen öffnet den Rechner wie bei der Suche', () => {
    const onOpen = vi.fn();
    render(['cable'], '', onOpen);
    act(() => {
      container.querySelector<HTMLButtonElement>('[aria-label="Favoriten"] button')!.click();
    });
    expect(onOpen).toHaveBeenCalledWith('cable');
  });

  it('bei aktiver Suche wird der Favoriten-Abschnitt ausgeblendet', () => {
    render(['cable'], 'kabel');
    expect(container.querySelector('[aria-label="Favoriten"]')).toBeNull();
  });
});
