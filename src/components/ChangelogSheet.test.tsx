import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ChangelogSheet } from './ChangelogSheet';
import { CHANGELOG } from '../data/changelog';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('ChangelogSheet als Vollbild-Sheet', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    document.body.style.overflow = '';
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    document.body.style.overflow = '';
  });

  function render(isOpen: boolean) {
    act(() => {
      root.render(<ChangelogSheet isOpen={isOpen} onClose={() => {}} />);
    });
  }

  it('rendert nichts, wenn isOpen false ist', () => {
    render(false);
    expect(document.body.querySelector('#changelog-title')).toBeNull();
  });

  it('rendert das Sheet mit allen Changelog-Einträgen', () => {
    render(true);
    const title = document.body.querySelector('#changelog-title');
    expect(title).not.toBeNull();
    expect(title?.textContent).toBe('Änderungsprotokoll');

    // Prüfe, dass die neueste Version sichtbar ist
    expect(document.body.textContent).toContain(`v${CHANGELOG[0].version}`);
    expect(document.body.textContent).toContain(CHANGELOG[0].date);

    // Prüfe, dass Stichpunkte gerendert werden
    for (const highlight of CHANGELOG[0].highlights) {
      expect(document.body.textContent).toContain(highlight);
    }
  });

  it('sperrt das Scrollen bei geöffnetem Sheet', () => {
    document.body.style.overflow = 'auto';
    render(true);
    expect(document.body.style.overflow).toBe('hidden');
    render(false);
    expect(document.body.style.overflow).toBe('auto');
  });
});
